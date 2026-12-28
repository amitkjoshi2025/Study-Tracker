"""Evidence-preserving editorial prompts for two-host intelligence briefings.

The host asks an editorial question; the expert always retains the source-derived
text. No new customer facts, incident details, statistics or outcomes are invented.
"""
import re

QUESTIONS={
    'market': (
        'What does this development actually mean for a customer?',
        'Where could the business impact be felt, and what should we verify?',
        'What would an architect want to understand before recommending a change?',
        'How could this influence a buying decision, without assuming demand?'),
    'case': (
        'What problem does the published evidence describe?',
        'What can we learn from this case, and what remains unverified?',
        'How would you turn this customer example into a discovery conversation?'),
    'technology': (
        'How should we evaluate this technology before putting it into a design?',
        'What would make this relevant to a real customer environment?',
        'What evidence would justify a proof of concept?'),
    'presales': (
        'How would a senior pre-sales consultant qualify this opportunity?',
        'What should we understand before proposing a solution?',
        'How does this information change the customer discovery conversation?'),
    'procurement': (
        'What is the buyer actually asking for, and what needs to be verified?',
        'How would you assess the procurement requirements before deciding to bid?',
        'What do we need to establish before treating this as a live opportunity?'),
    'standards': (
        'How can we translate this standard into a measurable technical requirement?',
        'What does this specification mean for interoperability and acceptance?'),
    'oem': (
        'Where could this product fit, and what would you validate before recommending it?',
        'What advantages and limitations should a customer compare?',
        'What evidence would help you distinguish a good fit from a poor one?'),
    'cyber': (
        'What does the published evidence tell us about this security issue?',
        'What should a security team validate before deciding how to respond?',
        'Where should defenders focus their attention, and what remains uncertain?'),
    'incident': (
        'What can we responsibly conclude from the available evidence?',
        'How would you translate this investigation into a defensive architecture discussion?',
        'What should the customer verify in their own environment?'),
    'weekly': (
        'Why should an infrastructure architect pay attention to this development?',
        'What would you take from this item into a customer discussion?',
        'What could we learn or validate from this report?'),
    'focus': (
        'How would this help an architect in a real customer conversation?',
        'What should we learn from this topic before making a recommendation?',
        'What is the practical application for a senior consultant?'),
}

OPENING={
    'market':'Welcome. What are we looking at in today’s market and technology briefing?',
    'presales':'Welcome to our pre-sales discussion. What should a senior consultant focus on today?',
    'oem':'Welcome. How will we compare products and separate evidence from vendor claims?',
    'cyber':'Welcome to our cybersecurity discussion. What evidence and defensive lessons are on the agenda?',
    'incident':'Welcome to our incident investigation. How will we distinguish confirmed facts from open questions?',
    'weekly':'Welcome to the weekly technology discussion. What should we pay attention to?',
    'focus':'Welcome to our architecture and consulting discussion. What is the focus for this week?',
}

def chapter_question(section,title,body,index,last=False):
    if index==0:
        return OPENING.get(section,OPENING['weekly'])
    if last:
        return 'Before we finish, what should I take into my next customer conversation?'
    low=body.lower(); heading=title.lower()
    key=section
    if section=='market':
        if low.startswith(('reviewed customer example','research candidate')):
            key='case'
        elif low.startswith('technology signal'):
            key='technology'
    if section=='presales':
        if low.startswith('procurement example'):key='procurement'
        elif low.startswith('standards watch'):key='standards'
    if section=='incident':
        if 'what is known' in heading:
            return 'What is confirmed in this case, and what is still unknown?'
        if 'security boundary' in heading:
            return 'What defensive boundary would you examine without assuming the actual cause?'
        if 'earlier warning' in heading:
            return 'What early-warning signals could defenders validate in their own environment?'
        if 'response and value' in heading:
            return 'If a similar concern arises, how would the responsible team respond and measure the outcome?'
        if 'workshop' in heading:
            return 'Could you walk me through a practical exercise for designing a useful alert?'
    questions=QUESTIONS.get(key,QUESTIONS['weekly'])
    return questions[(index-1)%len(questions)]

def chunks(text,limit=180):
    """Caption-size segments, preserving all original words and punctuation."""
    text=' '.join(str(text).split())
    for sentence in re.split(r'(?<=[.!?])\s+(?=[A-Z0-9“"])',text):
        while len(sentence)>limit:
            marks=[m.end() for m in re.finditer(r'[,;:]\s+',sentence[:limit+1]) if m.end()>=65]
            cut=marks[-1] if marks else sentence.rfind(' ',0,limit+1)
            if cut<1:break
            yield sentence[:cut].strip()
            sentence=sentence[cut:].strip()
        if sentence:yield sentence

def dialogue_segments(section,title,body,index,last=False):
    # Change editorial labels into spoken transitions; factual values remain unchanged.
    original=body
    transitions={
        'Reviewed customer example, not necessarily new today.':'This is a reviewed customer example, not necessarily a new story today.',
        'Research candidate, not a verified customer implementation.':'This is a research lead, not a verified customer implementation.',
        'The published pain point:':'Here is the problem the publisher describes:',
        'Requirement:':'The stated requirement:',
        'Reported outcome:':'What outcome did the publisher report?',
        'Discovery:':'For a discovery meeting, consider this:',
        'Presales approach:':'Here is how to approach it in pre-sales:',
        'Sales qualification:':'From a sales qualification perspective:',
        'Documented limitation for':'Now, pay attention to the documented limitation for',
        'Implementation tradeoff:':'Here is the implementation tradeoff:',
        'Commercial considerations:':'On the commercial side, consider this:',
        'Customer fit:':'For customer fit, consider this:',
    }
    for label,spoken in transitions.items():
        body=body.replace(label,spoken)
    return [('Host',chapter_question(section,title,original,index,last))]+[('Expert',s) for s in chunks(body)]

def transcript(segments):
    return '\n'.join(f'{role}: {text}' for role,text,*_ in segments)
