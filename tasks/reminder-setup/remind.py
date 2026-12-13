"""Sends due task reminders by web push and, if set up, WhatsApp through CallMeBot.
Runs from the private data repository. Task text is never printed to the log."""
import calendar, datetime as dt, json, os, sys, urllib.parse, urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(os.environ.get('DATA_DIR', '.'))
ZONE = ZoneInfo('Asia/Kolkata')
WINDOW = 180  # minutes: a late run still sends, but not hours later


def key_of(period, day):
    if period == 'day':
        return day.isoformat()
    if period == 'week':
        return (day - dt.timedelta(days=day.weekday())).isoformat()
    return day.isoformat()[:7]


def start_of(t):
    return dt.date.fromisoformat(t['start'])


def occurs(t, key):
    first = key_of(t['period'], start_of(t))
    return key >= first if t.get('repeat') else key == first


def is_done(t, key):
    p = (t.get('progress') or {}).get(key) or {}
    return bool(p.get('done')) or (t.get('target', 0) > 0 and p.get('amount', 0) >= t['target'])


def due_date(t, key):
    if t['period'] == 'day':
        return dt.date.fromisoformat(key)
    if t['period'] == 'week':
        return dt.date.fromisoformat(key) + dt.timedelta(days=start_of(t).weekday())
    year, month = map(int, key.split('-'))
    return dt.date(year, month, min(start_of(t).day, calendar.monthrange(year, month)[1]))


def open_tasks(tasks, today):
    out = []
    for t in tasks:
        key = key_of(t['period'], today)
        if not occurs(t, key):
            first = key_of(t['period'], start_of(t))
            if t.get('repeat') or first >= key:
                continue
            key = first  # an unfinished one-off task from earlier
        if not is_done(t, key):
            out.append((t, key))
    return sorted(out, key=lambda x: (x[0].get('time') or '99', x[0]['title']))


def due_now(docs, now):
    tasks = [d for k, d in docs.items() if k.startswith('task_') and not d.get('deleted')]
    settings = {'morning': '07:00', 'evening': '20:00', **docs.get('meta_settings', {})}
    today = now.date()
    clock = now.hour * 60 + now.minute

    def in_window(value):
        if not value:
            return False
        hour, minute = map(int, value.split(':'))
        return 0 <= clock - (hour * 60 + minute) < WINDOW

    left = open_tasks(tasks, today)
    body = '\n'.join('• ' + t['title'] for t, _ in left[:8])
    if len(left) > 8:
        body += f'\n…and {len(left) - 8} more'
    out = []
    if left and in_window(settings['morning']):
        out.append(dict(key=f'morning:{today}', title=f"Today's plan: {len(left)} open", body=body))
    if left and in_window(settings['evening']):
        out.append(dict(key=f'evening:{today}', title=f'Evening check: {len(left)} still open', body=body))
    for t, key in left:
        if in_window(t.get('time')) and due_date(t, key) == today:
            out.append(dict(key=f"task:{t['id']}:{today}", title='Task due', body=t['title']))
    return out


def push(docs, message):
    private = os.environ.get('VAPID_PRIVATE_KEY', '').strip()
    subs = [d['sub'] for k, d in docs.items() if k.startswith('sub_') and not d.get('deleted')]
    if not private or not subs:
        return 0
    from pywebpush import webpush
    sent = 0
    for sub in subs:
        # only ever post to the browser makers' push services
        host = urllib.parse.urlparse(sub.get('endpoint', '')).hostname or ''
        if not host.endswith(('.googleapis.com', '.push.services.mozilla.com', '.notify.windows.com', '.push.apple.com')):
            continue
        try:
            webpush(sub, json.dumps(message), vapid_private_key=private,
                    vapid_claims={'sub': 'mailto:amitkjoshi2025@users.noreply.github.com'}, ttl=6 * 3600, timeout=30)
            sent += 1
        except Exception as ex:
            status = getattr(getattr(ex, 'response', None), 'status_code', '')
            print('push failed', type(ex).__name__, status)
    return sent


def whatsapp(message):
    phone, apikey = os.environ.get('CALLMEBOT_PHONE', '').strip(), os.environ.get('CALLMEBOT_APIKEY', '').strip()
    if not phone or not apikey:
        return 0
    query = urllib.parse.urlencode(dict(phone=phone, apikey=apikey, text=message['title'] + '\n' + message['body']))
    try:
        with urllib.request.urlopen('https://api.callmebot.com/whatsapp.php?' + query, timeout=30) as r:
            return int(r.status in (200, 209))
    except Exception as ex:
        print('whatsapp failed', type(ex).__name__)  # the address holds the key, so it is not printed
        return 0


def main():
    data, state_file = ROOT / 'tasks.json', ROOT / 'reminders-state.json'
    docs = json.loads(data.read_text()) if data.exists() else {}
    state = json.loads(state_file.read_text()) if state_file.exists() else {}
    now = dt.datetime.now(ZONE)
    if os.environ.get('TEST') == 'true':
        messages = [dict(key='test', title='Test reminder', body='Your task reminders are set up.')]
    else:
        messages = [m for m in due_now(docs, now) if m['key'] not in state]
    failed = 0
    for m in messages:
        count = push(docs, m) + whatsapp(m)
        print(m['key'].split(':')[0], 'sent to', count, 'channel(s)')
        if not count:
            failed += 1
        elif m['key'] != 'test':
            state[m['key']] = now.date().isoformat()
    cutoff = (now.date() - dt.timedelta(days=40)).isoformat()
    state = {k: v for k, v in state.items() if v >= cutoff}
    if messages:
        state_file.write_text(json.dumps(state))
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
