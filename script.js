// IDEA Sec. 300.8 Disability Categories Mapping
const DISABILITY_CATEGORIES = {
    'Autism': {
        keywords: ['repetitive', 'routines', 'sensory', 'social', 'communication', 'stereotyped', 'nonverbal'],
        strategies: ['Visual schedules', 'Social stories', 'Sensory breaks', 'Structured transitions', 'Predictable routines']
    },
    'Emotional Disturbance': {
        keywords: ['mood', 'unhappy', 'relationships', 'behavior', 'anxiety', 'outbursts', 'depression'],
        strategies: ['Calm down corner', 'Positive reinforcement', 'Daily check-ins', 'Choice boards', 'Emotional regulation training']
    },
    'Other Health Impairment': {
        keywords: ['attention', 'focus', 'distracted', 'alertness', 'fatigue', 'fidgets', 'hyperactivity'],
        strategies: ['Movement breaks', 'Visual timers', 'Preferred seating', 'Fidget tools', 'Task chunking']
    },
    'Specific Learning Disability': {
        keywords: ['reading', 'math', 'writing', 'processing', 'comprehension', 'dyslexia', 'calculation'],
        strategies: ['Multisensory learning', 'Graphic organizers', 'Repeated practice', 'Assistive technology', 'Explicit instruction']
    },
    'Speech Language Impairment': {
        keywords: ['communication', 'talking', 'stuttering', 'understanding', 'articulation', 'language'],
        strategies: ['Visual aids', 'Modeling', 'Wait time', 'Peer communication', 'Augmentative communication']
    },
    'Hearing Impairment': {
        keywords: ['hearing', 'deaf', 'sound', 'listen', 'auditory'],
        strategies: ['Visual cues', 'FM systems', 'Preferential seating', 'Written instructions']
    },
    'Intellectual Disability': {
        keywords: ['cognitive', 'learning', 'slow', 'memory', 'adaptive'],
        strategies: ['Task analysis', 'Repetition', 'Visual supports', 'Simplified language']
    }
};

let studentData = {
    observations: "",
    profile: null,
    possibleCategories: [],
    plan: null,
    history: []
};

document.addEventListener('DOMContentLoaded', function() {
    loadStudentData();
    updateAbanti();
    updateHome();
});

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    updateNav(id);
}

function updateNav(screenId) {
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = Array.from(document.querySelectorAll('.nav-btn')).find(btn => 
        btn.onclick.toString().includes(`'${screenId}'`)
    );
    if (activeBtn) activeBtn.classList.add('active');
}

const observationPresets = {
    distraction: "Student frequently looks away from tasks, fidgets constantly, requires multiple prompts to refocus, and has difficulty sustaining attention for more than 2-3 minutes.",
    participation: "Student rarely volunteers answers, avoids eye contact during group activities, remains silent during discussions, but completes individual written work accurately.",
    sensory: "Student covers ears during announcements, seeks deep pressure (hugs self), becomes overwhelmed in crowded spaces, and shows discomfort with certain textures or lighting.",
    focus: "Student demonstrates limited alertness to instructional content, easily distracted by environmental stimuli, struggles with transitions between activities.",
    behavior: "Student displays inappropriate emotional responses, difficulty maintaining peer relationships, frequent outbursts under normal circumstances.",
    communication: "Student has difficulty expressing needs verbally, struggles to follow multi-step directions, shows frustration when trying to communicate ideas."
};

function applyPreset() {
    const preset = document.getElementById('obs-preset').value;
    if (preset === 'custom') {
        document.getElementById('obs-text').value = '';
        return;
    }
    document.getElementById('obs-text').value = observationPresets[preset];
}

function generateProfile() {
    const text = document.getElementById('obs-text').value.trim();
    if (!text) return alert('Please enter an observation first!');
    
    studentData.observations = text;
    
    const analysis = analyzeObservations(text);
    
    studentData.profile = {
        strengths: analysis.strengths,
        challenges: analysis.challenges,
        learningStyle: analysis.style,
        recommendations: analysis.recommendations
    };
    
    studentData.possibleCategories = analysis.possibleCategories;
    
    displayProfile();
    updateAligiPlan();
    saveStudentData();
}

function analyzeObservations(text) {
    const lowerText = text.toLowerCase();
    
    const strengths = [];
    if (lowerText.includes('written') || lowerText.includes('individual')) strengths.push('Strong independent work');
    if (lowerText.includes('accurate') || lowerText.includes('completes')) strengths.push('Task completion');
    if (!lowerText.includes('never') && !lowerText.includes('rarely')) strengths.push('Engaged when motivated');
    
    const challenges = [];
    if (lowerText.includes('distract') || lowerText.includes('focus')) challenges.push('Attention regulation');
    if (lowerText.includes('participat') || lowerText.includes('silent')) challenges.push('Social engagement');
    if (lowerText.includes('sensory') || lowerText.includes('overwhelm')) challenges.push('Sensory processing');
    
    const possibleCategories = [];
    for (const [category, data] of Object.entries(DISABILITY_CATEGORIES)) {
        const matches = data.keywords.some(keyword => lowerText.includes(keyword));
        if (matches) possibleCategories.push(category);
    }
    
    return {
        strengths: strengths.length ? strengths.join(', ') : 'Emerging skills observed',
        challenges: challenges.length ? challenges.join(', ') : 'Needs further observation',
        style: lowerText.includes('visual') ? 'Visual' : lowerText.includes('hands') ? 'Hands-on' : 'Multimodal',
        recommendations: ['Structured environment', 'Clear expectations', 'Positive reinforcement'],
        possibleCategories
    };
}

function displayProfile() {
    const output = document.getElementById('profile-output');
    output.innerHTML = `
        <div class="profile-section">
            <h3>Student Profile Generated</h3>
            <div class="profile-grid">
                <div>
                    <strong>Strengths:</strong><br>
                    <span class="status good">${studentData.profile.strengths}</span>
                </div>
                <div>
                    <strong>Challenges:</strong><br>
                    <span class="status warning">${studentData.profile.challenges}</span>
                </div>
            </div>
            <div style="margin-top: 20px;">
                <strong>Learning Style:</strong> ${studentData.profile.learningStyle}<br><br>
                ${studentData.possibleCategories.length ? `
                    <strong>Possible IDEA Categories (Sec. 300.8):</strong><br>
                    ${studentData.possibleCategories.map(cat => `<span class="status possible">${cat}</span>`).join(' ')}
                ` : ''}
            </div>
        </div>
    `;
}

function updateAligiPlan() {
    if (!studentData.profile) {
        document.getElementById('plan-container').innerHTML = '<p class="status warning">Complete Akit observation first to generate a tailored plan</p>';
        return;
    }

    const plan = generateIDEACompliantPlan();
    studentData.plan = plan;
    
    document.getElementById('plan-container').innerHTML = `
        <div class="profile-section">
            <h3>Teaching Plan (IDEA Sec. 300.8 Compliant)</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px;">
                <div>
                    <h4>SMART Goals</h4>
                    <ul style="color: white;">
                        <li>${plan.goals[0]}</li>
                        <li>${plan.goals[1]}</li>
                    </ul>
                </div>
                <div>
                    <h4>Primary Strategies</h4>
                    <ul style="color: white;">
                        <li>${plan.strategies[0]}</li>
                        <li>${plan.strategies[1]}</li>
                    </ul>
                </div>
            </div>
            <div style="margin-top: 20px;">
                <h4>Targeted Accommodations</h4>
                <ul style="color: white;">${plan.accommodations.map(a => `<li>${a}</li>`).join('')}</ul>
                ${plan.categorySpecific ? `<div style="margin-top: 15px; padding: 10px; background: rgba(255,255,255,0.2); border-radius: 6px;">
                    <strong>Sec. 300.8 Focus:</strong> ${plan.categorySpecific}
                </div>` : ''}
            </div>
        </div>
    `;
}

function generateIDEACompliantPlan() {
    const profile = studentData.profile;
    const categories = studentData.possibleCategories;
    const challenges = profile.challenges.toLowerCase();
    
    let primaryCategory = categories[0] || 'Other Health Impairment';
    let categoryStrategies = DISABILITY_CATEGORIES[primaryCategory]?.strategies || [];
    
    const customizedGoals = [
        `By end of 8 weeks, student will improve ${challenges} skills from current baseline to 75% accuracy using ${primaryCategory} supports (Sec. 300.8 ${primaryCategory})`,
        `Student will demonstrate increased task engagement by sustaining focus for 10 consecutive minutes, 4/5 opportunities`
    ];
    
    const customizedStrategies = [
        categoryStrategies[0] || 'Visual supports',
        categoryStrategies[1] || 'Structured environment',
        `Targeted ${challenges} intervention`,
        'Progress monitoring with data collection'
    ];
    
    const customizedAccommodations = [
        'Preferential seating arrangement',
        `-${primaryCategory} specific supports`,
        'Extended processing time',
        'Frequent positive reinforcement'
    ];
    
    return { 
        goals: customizedGoals, 
        strategies: customizedStrategies.slice(0,4), 
        accommodations: customizedAccommodations,
        categorySpecific: `${primaryCategory} (Sec. 300.8(c)(${getCategoryNumber(primaryCategory)}))`
    };
}

function getCategoryNumber(category) {
    const categoryNumbers = {
        'Autism': '1',
        'Emotional Disturbance': '4',
        'Other Health Impairment': '9',
        'Specific Learning Disability': '10',
        'Speech Language Impairment': '11'
    };
    return categoryNumbers[category] || 'TBD';
}

function savePlan() {
    if (!studentData.plan) return alert('Generate plan first!');
    saveStudentData();
    alert('Teaching plan saved!');
}

const realTimeSupport = {
    distracted: "Use 'First-Then' visual board + 2-minute movement break",
    frustrated: "Offer choice board + deep pressure (squeeze toy) + wait time",
    behavior: "Review expectations + positive reinforcement + calm-down space",
    working: "Specific praise + token toward preferred activity"
};

function getImmediateHelp() {
    const input = document.getElementById('challenge-input').value.toLowerCase().trim();
    if (!input) return alert('Enter current challenge!');
    
    let suggestion = "Break task into smaller steps with visual support";
    
    if (input.includes('focus') || input.includes('distract')) suggestion = realTimeSupport.distracted;
    else if (input.includes('frustrat') || input.includes('upset')) suggestion = realTimeSupport.frustrated;
    else if (input.includes('behav') || input.includes('angry')) suggestion = realTimeSupport.behavior;
    
    showSuggestion(suggestion, input);
}

function quickSupport(type) {
    document.getElementById('challenge-input').value = type;
    showSuggestion(realTimeSupport[type], type);
}

function showSuggestion(suggestion, challenge) {
    document.getElementById('aldo-output').innerHTML = `
        <h3>Immediate Action:</h3>
        <p><strong>${suggestion}</strong></p>
        <small>Challenge: ${challenge}</small>
    `;
    
    document.getElementById('worked-btn').style.display = 'inline-block';
    document.getElementById('not-worked-btn').style.display = 'inline-block';
    
    studentData.history.unshift({
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        challenge: challenge,
        strategy: suggestion,
        worked: null
    });
    
    updateAbanti();
    saveStudentData();
}

function feedbackWorked() {
    if (studentData.history.length > 0) {
        studentData.history[0].worked = true;
        saveStudentData();
        updateAbanti();
        document.getElementById('aldo-output').innerHTML += '<div class="status good" style="margin-top:15px;">Marked as effective!</div>';
        hideFeedbackButtons();
    }
}

function feedbackNotWorked() {
    if (studentData.history.length > 0) {
        studentData.history[0].worked = false;
        saveStudentData();
        updateAbanti();
        document.getElementById('aldo-output').innerHTML += '<div class="status danger" style="margin-top:15px;">Try next strategy</div>';
        hideFeedbackButtons();
    }
}

function hideFeedbackButtons() {
    document.getElementById('worked-btn').style.display = 'none';
    document.getElementById('not-worked-btn').style.display = 'none';
}

function updateAbanti() {
    const list = document.getElementById('history-list');
    const summary = document.getElementById('progress-summary');
    
    if (studentData.history.length === 0) {
        list.innerHTML = '<p class="status warning">No progress data yet. Use Aldo-Aldo during teaching!</p>';
        summary.innerHTML = '';
        return;
    }
    
    list.innerHTML = studentData.history.slice(0, 8).map(item => `
        <div class="history-item">
            <div><strong>${item.challenge}</strong></div>
            <div><small>${item.date} ${item.time}</small></div>
            <div><strong>Strategy:</strong> ${item.strategy}</div>
            <span class="status ${item.worked === true ? 'good' : item.worked === false ? 'danger' : 'warning'}">
                ${item.worked === true ? 'Success' : item.worked === false ? 'Adjust' : 'Pending'}
            </span>
        </div>
    `).join('');
    
    const successes = studentData.history.filter(h => h.worked === true).length;
    const total = studentData.history.filter(h => h.worked !== null).length;
    const successRate = total > 0 ? Math.round((successes / total) * 100) : 0;
    
    summary.innerHTML = `
        <h3>Progress Summary</h3>
        <div style="font-size: 24px; font-weight: bold;">${successRate}% Success Rate</div>
        <div>${successes}/${total} strategies effective</div>
        <div style="margin-top: 10px; font-size: 14px;">
            ${studentData.history.length} total interventions tracked
        </div>
    `;
}

function generateReport() {
    if (studentData.history.length === 0) return alert('Track some progress first!');
    
    const successes = studentData.history.filter(h => h.worked === true);
    const successRate = Math.round((successes.length / studentData.history.filter(h => h.worked !== null).length) * 100);
    
    const report = `ANTABE SYSTEM PROGRESS REPORT
IDEA Sec. 300.8 Compliant
Generated: ${new Date().toLocaleDateString()}

STUDENT PROFILE:
${studentData.profile ? `
Strengths: ${studentData.profile.strengths}
Challenges: ${studentData.profile.challenges}
Possible Categories: ${studentData.possibleCategories.join(', ') || 'Further assessment needed'}
` : 'No profile generated'}

PROGRESS SUMMARY:
- Success Rate: ${successRate}%
- Total Interventions: ${studentData.history.length}
- Effective Strategies: ${successes.length}

TOP STRATEGIES:
${successes.slice(0, 5).map(s => `• ${s.strategy}`).join('\n') || 'Continue tracking'}

RECOMMENDED PLAN:
${studentData.plan ? `
Goals: ${studentData.plan.goals.join('; ')}
Key Strategies: ${studentData.plan.strategies.join(', ')}
` : 'Generate Aligi plan'}

Generated by Antabe System - RA 11650 & IDEA Sec. 300.8 Compliant
`;
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `antabe_report_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

function updateHome() {
    const recent = document.getElementById('recent-students');
    if (studentData.profile) {
        recent.innerHTML = `
            <div style="margin-top: 30px; padding: 20px; background: #e8f5e8; border-radius: 8px;">
                <h3>Current Student</h3>
                <strong>${studentData.profile.strengths.split(',')[0]}</strong><br>
                <small>Progress: ${Math.round((studentData.history.filter(h => h.worked === true).length / Math.max(1, studentData.history.length)) * 100)}% success</small>
            </div>
        `;
    }
}

function saveStudentData() {
    localStorage.setItem('antabe-student', JSON.stringify(studentData));
}

function loadStudentData() {
    const saved = localStorage.getItem('antabe-student');
    if (saved) {
        studentData = { ...studentData, ...JSON.parse(saved) };
        if (studentData.profile) {
            displayProfile();
            updateAligiPlan();
        }
        updateAbanti();
    }
}

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') showScreen('home');
    if (e.key === '1') showScreen('akit');
    if (e.key === '2') showScreen('aligi');
    if (e.key === '3') showScreen('aldo');
    if (e.key === '4') showScreen('abanti');
});

console.log(' Antabe System v2.0 ');
console.log(' IDEA Sec. 300.8 Integration Complete');
console.log(' All data saved locally - Fully offline');