// Additional Staff Functions to Complete the System
// Add these functions to your staff-app.js file

// Enhanced View Participants with Complete Functionality
function showViewParticipants() {
    document.getElementById("content").innerHTML = `
        <h2>👥 Manage Participants</h2>
        
        <div style="margin-bottom: 30px;">
            <button onclick="showAddParticipantForm()" style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: 600;">
                ➕ Add New Participant
            </button>
        </div>
        
        <div style="margin-bottom: 20px;">
            <label for="filterCompetition" style="font-weight: 600; color: #800020;">Filter by Competition:</label>
            <select id="filterCompetition" onchange="filterParticipants()" style="margin-left: 10px; padding: 8px 12px; border: 2px solid #ddd; border-radius: 5px;">
                <option value="">All Competitions</option>
            </select>
        </div>
        
        <div id="participantsList">
            <div style="text-align: center; padding: 40px;">
                <div style="font-size: 24px;">⏳</div>
                <p>Loading participants...</p>
            </div>
        </div>
    `;

    // Populate competition filter dropdown
    fetch('http://localhost:3002/competitions')
    .then(response => response.json())
    .then(competitions => {
        const filterSelect = document.getElementById("filterCompetition");
        competitions.forEach(competition => {
            const option = document.createElement("option");
            option.value = competition.competition_id;
            option.textContent = `${competition.competition_name} ${competition.is_pageant ? '👑' : '🎪'}`;
            filterSelect.appendChild(option);
        });
    });

    // Load and display participants
    loadParticipants();
}

function loadParticipants(competitionId = '') {
    const url = competitionId ? 
        `http://localhost:3002/participants/${competitionId}` : 
        'http://localhost:3002/participants';

    fetch(url)
    .then(response => response.json())
    .then(participants => {
        let participantsHtml = '';
        
        if (participants.length === 0) {
            participantsHtml = `
                <div style="text-align: center; padding: 40px; background: #f8f9fa; border-radius: 8px;">
                    <div style="font-size: 48px; margin-bottom: 20px;">👥</div>
                    <h3>No Participants Yet</h3>
                    <p>Add your first participant to get started!</p>
                    <button onclick="showAddParticipantForm()" class="card-button">Add Participant</button>
                </div>
            `;
        } else {
            participantsHtml = '<div style="display: grid; gap: 20px;">';
            
            participants.forEach(participant => {
                const statusColor = participant.registration_fee === 'paid' ? '#28a745' : 
                                   participant.registration_fee === 'pending' ? '#ffc107' : '#17a2b8';
                const eventIcon = participant.is_pageant ? '👑' : '🎪';
                
                participantsHtml += `
                    <div class="dashboard-card" style="text-align: left;">
                        <div style="display: flex; justify-content: space-between; align-items: start;">
                            <div style="flex: 1;">
                                <h3>${participant.participant_name} ${eventIcon}</h3>
                                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin: 15px 0;">
                                    <div>
                                        <p><strong>Age:</strong> ${participant.age}</p>
                                        <p><strong>Gender:</strong> ${participant.gender}</p>
                                        <p><strong>Email:</strong> ${participant.email}</p>
                                    </div>
                                    <div>
                                        <p><strong>Competition:</strong> ${participant.competition_name}</p>
                                        <p><strong>Event Type:</strong> ${participant.type_name} ${eventIcon}</p>
                                        <p><strong>Performance:</strong> ${participant.performance_title || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p><strong>School/Org:</strong> ${participant.school_organization || 'N/A'}</p>
                                        <p><strong>Status:</strong> <span style="color: ${statusColor}; font-weight: bold;">${participant.registration_fee.toUpperCase()}</span></p>
                                        ${participant.is_pageant && participant.height ? `<p><strong>Height:</strong> ${participant.height}</p>` : ''}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div style="margin-top: 20px;">
                            <button onclick="viewParticipantDetails(${participant.participant_id})" style="margin: 2px; padding: 8px 16px; background: #17a2b8; color: white; border: none; border-radius: 4px; cursor: pointer;">👁️ View Details</button>
                            <button onclick="editParticipant(${participant.participant_id})" style="margin: 2px; padding: 8px 16px; background: #ffc107; color: #000; border: none; border-radius: 4px; cursor: pointer;">✏️ Edit</button>
                            <button onclick="deleteParticipant(${participant.participant_id})" style="margin: 2px; padding: 8px 16px; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer;">🗑️ Delete</button>
                        </div>
                    </div>
                `;
            });
            
            participantsHtml += '</div>';
        }

        document.getElementById("participantsList").innerHTML = participantsHtml;
    })
    .catch(error => {
        console.error('Error fetching participants:', error);
        document.getElementById("participantsList").innerHTML = '<p class="alert alert-error">Error loading participants.</p>';
    });
}

function filterParticipants() {
    const competitionId = document.getElementById("filterCompetition").value;
    loadParticipants(competitionId);
}

// View Participant Details
function viewParticipantDetails(id) {
    fetch(`http://localhost:3002/participant/${id}`)
    .then(response => response.json())
    .then(participant => {
        const statusColor = participant.registration_fee === 'paid' ? '#28a745' : 
                           participant.registration_fee === 'pending' ? '#ffc107' : '#17a2b8';
        const eventIcon = participant.is_pageant ? '👑' : '🎪';
        
        let detailsHtml = `
            <h2>👁️ Participant Details</h2>
            <div class="dashboard-card" style="text-align: left; max-width: 800px; margin: 0 auto;">
                <h3>${participant.participant_name} ${eventIcon}</h3>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-top: 20px;">
                    <div>
                        <h4 style="color: #800020; border-bottom: 1px solid #800020; padding-bottom: 5px;">Basic Information</h4>
                        <p><strong>Email:</strong> ${participant.email}</p>
                        <p><strong>Phone:</strong> ${participant.phone || 'Not provided'}</p>
                        <p><strong>Age:</strong> ${participant.age}</p>
                        <p><strong>Gender:</strong> ${participant.gender}</p>
                        <p><strong>School/Organization:</strong> ${participant.school_organization || 'Not specified'}</p>
                    </div>
                    <div>
                        <h4 style="color: #800020; border-bottom: 1px solid #800020; padding-bottom: 5px;">Competition Details</h4>
                        <p><strong>Competition:</strong> ${participant.competition_name}</p>
                        <p><strong>Event Type:</strong> ${participant.type_name} ${eventIcon}</p>
                        <p><strong>Registration Status:</strong> <span style="color: ${statusColor}; font-weight: bold;">${participant.registration_fee.toUpperCase()}</span></p>
                        <p><strong>Registration Date:</strong> ${participant.registration_date ? new Date(participant.registration_date).toLocaleDateString() : 'Not recorded'}</p>
                    </div>
                </div>
                
                <div style="margin-top: 25px;">
                    <h4 style="color: #800020; border-bottom: 1px solid #800020; padding-bottom: 5px;">Performance Information</h4>
                    <p><strong>Performance Title:</strong> ${participant.performance_title || 'Not specified'}</p>
                    <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 10px;">
                        <strong>Performance Description:</strong><br>
                        ${participant.performance_description || 'No description provided'}
                    </div>
                </div>
        `;
        
        // Add pageant specific information if applicable
        if (participant.is_pageant) {
            detailsHtml += `
                <div style="margin-top: 25px;">
                    <h4 style="color: #ff69b4; border-bottom: 1px solid #ff69b4; padding-bottom: 5px;">👑 Pageant Information</h4>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                        <div>
                            <p><strong>Height:</strong> ${participant.height || 'Not provided'}</p>
                            <p><strong>Measurements:</strong> ${participant.measurements || 'Not provided'}</p>
                        </div>
                        <div>
                            <p><strong>Special Talents:</strong></p>
                            <div style="background: #f9f9f9; padding: 10px; border-radius: 5px; margin-top: 5px;">
                                ${participant.talents || 'Not specified'}
                            </div>
                        </div>
                    </div>
                    <div style="margin-top: 15px;">
                        <p><strong>Awards & Achievements:</strong></p>
                        <div style="background: #f9f9f9; padding: 10px; border-radius: 5px; margin-top: 5px;">
                            ${participant.special_awards || 'Not specified'}
                        </div>
                    </div>
                </div>
            `;
        }
        
        detailsHtml += `
            </div>
            <br>
            <div style="text-align: center;">
                <button onclick="showViewParticipants()" style="padding: 12px 20px; background: #6c757d; color: white; border: none; border-radius: 8px; cursor: pointer; margin-right: 10px;">← Back to Participants</button>
                <button onclick="editParticipant(${participant.participant_id})" class="card-button">✏️ Edit Participant</button>
            </div>
        `;
        
        document.getElementById("content").innerHTML = detailsHtml;
    })
    .catch(error => {
        console.error('Error fetching participant details:', error);
        alert('Error loading participant details');
    });
}

// Edit Participant (Staff can edit basic info)
function editParticipant(id) {
    fetch(`http://localhost:3002/participant/${id}`)
    .then(response => response.json())
    .then(participant => {
        document.getElementById("content").innerHTML = `
            <h2>✏️ Edit Participant</h2>
            
            <form id="editParticipantForm" style="max-width: 800px;">
                <input type="hidden" id="participant_id" value="${participant.participant_id}">
                
                <div class="form-section">
                    <h3 style="color: #800020; border-bottom: 2px solid #800020; padding-bottom: 10px; margin-bottom: 20px;">Basic Information</h3>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                        <div>
                            <label for="participant_name">Participant Name:</label>
                            <input type="text" id="participant_name" name="participant_name" value="${participant.participant_name}" required>
                        </div>
                        <div>
                            <label for="email">Email Address:</label>
                            <input type="email" id="email" name="email" value="${participant.email}" required>
                        </div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px;">
                        <div>
                            <label for="phone">Phone Number:</label>
                            <input type="tel" id="phone" name="phone" value="${participant.phone || ''}">
                        </div>
                        <div>
                            <label for="age">Age:</label>
                            <input type="number" id="age" name="age" value="${participant.age}" min="1" max="120" required>
                        </div>
                        <div>
                            <label for="gender">Gender:</label>
                            <select id="gender" name="gender" required>
                                <option value="male" ${participant.gender === 'male' ? 'selected' : ''}>Male</option>
                                <option value="female" ${participant.gender === 'female' ? 'selected' : ''}>Female</option>
                                <option value="other" ${participant.gender === 'other' ? 'selected' : ''}>Other</option>
                            </select>
                        </div>
                    </div>
                    
                    <label for="school_organization">School/Organization:</label>
                    <input type="text" id="school_organization" name="school_organization" value="${participant.school_organization || ''}" placeholder="Enter school, company, or organization name">
                </div>
                
                <div class="form-section">
                    <h3 style="color: #800020; border-bottom: 2px solid #800020; padding-bottom: 10px; margin: 30px 0 20px 0;">Performance Details</h3>
                    
                    <div style="display: grid; grid-template-columns: 1fr auto; gap: 15px;">
                        <div>
                            <label for="performance_title">Performance/Entry Title:</label>
                            <input type="text" id="performance_title" name="performance_title" value="${participant.performance_title || ''}" placeholder="Title of performance, talent, or entry">
                        </div>
                        <div>
                            <label for="registration_fee">Registration Status:</label>
                            <select id="registration_fee" name="registration_fee" required>
                                <option value="pending" ${participant.registration_fee === 'pending' ? 'selected' : ''}>Pending Payment</option>
                                <option value="paid" ${participant.registration_fee === 'paid' ? 'selected' : ''}>Paid</option>
                                <option value="waived" ${participant.registration_fee === 'waived' ? 'selected' : ''}>Fee Waived</option>
                            </select>
                        </div>
                    </div>
                    
                    <label for="performance_description">Performance Description:</label>
                    <textarea id="performance_description" name="performance_description" rows="3" placeholder="Describe the performance, talent, or what the participant will be presenting...">${participant.performance_description || ''}</textarea>
                </div>
                
                ${participant.is_pageant ? `
                    <div class="form-section">
                        <h3 style="color: #ff69b4; border-bottom: 2px solid #ff69b4; padding-bottom: 10px; margin: 30px 0 20px 0;">👑 Beauty Pageant Information</h3>
                        
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                            <div>
                                <label for="height">Height:</label>
                                <input type="text" id="height" name="height" value="${participant.height || ''}" placeholder="e.g., 5'6&quot; or 168cm">
                            </div>
                            <div>
                                <label for="measurements">Measurements:</label>
                                <input type="text" id="measurements" name="measurements" value="${participant.measurements || ''}" placeholder="e.g., 34-24-36">
                            </div>
                        </div>
                        
                        <label for="talents">Special Talents & Skills:</label>
                        <textarea id="talents" name="talents" rows="3" placeholder="List special talents, skills, musical instruments, languages, etc...">${participant.talents || ''}</textarea>
                        
                        <label for="special_awards">Awards & Achievements:</label>
                        <textarea id="special_awards" name="special_awards" rows="3" placeholder="List awards, honors, achievements, leadership positions, academic honors, etc...">${participant.special_awards || ''}</textarea>
                    </div>
                ` : ''}
                
                <div style="margin-top: 40px; text-align: center;">
                    <button type="submit" style="background: linear-gradient(135deg, #800020 0%, #a0002a 100%); color: white; border: none; padding: 15px 40px; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 18px;">
                        💾 Update Participant
                    </button>
                    <button type="button" onclick="showViewParticipants()" class="secondary" style="margin-left: 15px; padding: 15px 30px; font-size: 16px;">
                        Cancel
                    </button>
                </div>
            </form>
        `;

        document.getElementById("editParticipantForm").onsubmit = function(event) {
            event.preventDefault();

            const participantData = {
                participant_name: document.getElementById("participant_name").value,
                email: document.getElementById("email").value,
                phone: document.getElementById("phone").value,
                age: document.getElementById("age").value,
                gender: document.getElementById("gender").value,
                school_organization: document.getElementById("school_organization").value,
                performance_title: document.getElementById("performance_title").value,
                performance_description: document.getElementById("performance_description").value,
                registration_fee: document.getElementById("registration_fee").value,
                competition_id: participant.competition_id // Keep original competition
            };

            // Add pageant fields if applicable
            if (participant.is_pageant) {
                participantData.height = document.getElementById("height").value;
                participantData.measurements = document.getElementById("measurements").value;
                participantData.talents = document.getElementById("talents").value;
                participantData.special_awards = document.getElementById("special_awards").value;
            }

            fetch(`http://localhost:3002/update-participant/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(participantData)
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('Participant updated successfully!');
                    showViewParticipants();
                } else {
                    alert('Error: ' + data.error);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Error updating participant');
            });
        };
    })
    .catch(error => {
        console.error('Error fetching participant:', error);
        alert('Error loading participant data');
    });
}

// Delete Participant
function deleteParticipant(id) {
    if (confirm('Are you sure you want to delete this participant? This will also remove all their scores.')) {
        fetch(`http://localhost:3002/delete-participant/${id}`, {
            method: 'DELETE',
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Participant deleted successfully!');
                showViewParticipants();
            } else {
                alert('Error: ' + data.error);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error deleting participant');
        });
    }
}

// View Judges (Staff can view but not modify)
function showViewJudges() {
    document.getElementById("content").innerHTML = `
        <h2>⚖️ View Judges</h2>
        <p style="margin-bottom: 20px;">View judge assignments and expertise. Contact administrator to modify judge information.</p>
        
        <div id="judgesList">
            <div style="text-align: center; padding: 40px;">
                <div style="font-size: 24px;">⏳</div>
                <p>Loading judges...</p>
            </div>
        </div>
    `;

    fetch('http://localhost:3002/judges')
    .then(response => response.json())
    .then(judges => {
        let judgesHtml = '';
        
        if (judges.length === 0) {
            judgesHtml = `
                <div style="text-align: center; padding: 40px; background: #f8f9fa; border-radius: 8px;">
                    <div style="font-size: 48px; margin-bottom: 20px;">⚖️</div>
                    <h3>No Judges Yet</h3>
                    <p>Contact the administrator to add judges to the system.</p>
                </div>
            `;
        } else {
            judgesHtml = '<div style="display: grid; gap: 20px;">';
            
            judges.forEach(judge => {
                const eventIcon = judge.is_pageant ? '👑' : '🎪';
                
                judgesHtml += `
                    <div class="dashboard-card" style="text-align: left;">
                        <h3>⚖️ ${judge.judge_name}</h3>
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin: 15px 0;">
                            <div>
                                <p><strong>Email:</strong> ${judge.email}</p>
                                <p><strong>Phone:</strong> ${judge.phone || 'Not provided'}</p>
                                <p><strong>Experience:</strong> ${judge.experience_years} years</p>
                            </div>
                            <div>
                                <p><strong>Competition:</strong> ${judge.competition_name || 'Not assigned'}</p>
                                <p><strong>Event Type:</strong> ${judge.type_name ? `${judge.type_name} ${eventIcon}` : 'N/A'}</p>
                                <p><strong>Username:</strong> ${judge.username || 'Not set'}</p>
                            </div>
                            <div>
                                <p><strong>Expertise:</strong></p>
                                <div style="background: #f9f9f9; padding: 8px; border-radius: 4px; font-size: 14px;">
                                    ${judge.expertise || 'Not specified'}
                                </div>
                            </div>
                        </div>
                        <div style="margin-top: 20px;">
                            <button onclick="viewJudgeDetails(${judge.judge_id})" style="margin: 2px; padding: 8px 16px; background: #17a2b8; color: white; border: none; border-radius: 4px; cursor: pointer;">👁️ View Details</button>
                        </div>
                    </div>
                `;
            });
            
            judgesHtml += '</div>';
        }

        document.getElementById("judgesList").innerHTML = judgesHtml;
    })
    .catch(error => {
        console.error('Error loading judges:', error);
        document.getElementById("judgesList").innerHTML = '<p class="alert alert-error">Error loading judges.</p>';
    });
}

// View Judge Details (Staff can view only)
function viewJudgeDetails(id) {
    fetch(`http://localhost:3002/judge/${id}`)
    .then(response => response.json())
    .then(judge => {
        const eventIcon = judge.is_pageant ? '👑' : '🎪';
        
        document.getElementById("content").innerHTML = `
            <h2>👁️ Judge Details</h2>
            <div class="dashboard-card" style="text-align: left; max-width: 700px; margin: 0 auto;">
                <h3>⚖️ ${judge.judge_name}</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-top: 20px;">
                    <div>
                        <h4 style="color: #800020; border-bottom: 1px solid #800020; padding-bottom: 5px;">Contact Information</h4>
                        <p><strong>Email:</strong> ${judge.email}</p>
                        <p><strong>Phone:</strong> ${judge.phone || 'Not provided'}</p>
                        <p><strong>Username:</strong> ${judge.username || 'Not set'}</p>
                        <p><strong>Experience:</strong> ${judge.experience_years} years</p>
                    </div>
                    <div>
                        <h4 style="color: #800020; border-bottom: 1px solid #800020; padding-bottom: 5px;">Assignment Details</h4>
                        <p><strong>Assigned Competition:</strong> ${judge.competition_name || 'Not assigned'}</p>
                        <p><strong>Event Type:</strong> ${judge.type_name ? `${judge.type_name} ${eventIcon}` : 'N/A'}</p>
                        <p><strong>Account Status:</strong> <span style="color: #28a745;">Active</span></p>
                    </div>
                </div>
                
                <div style="margin-top: 25px;">
                    <h4 style="color: #800020; border-bottom: 1px solid #800020; padding-bottom: 5px;">Areas of Expertise</h4>
                    <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 10px;">
                        ${judge.expertise || 'No expertise specified'}
                    </div>
                </div>
                
                <div style="margin-top: 25px;">
                    <h4 style="color: #800020; border-bottom: 1px solid #800020; padding-bottom: 5px;">Credentials & Qualifications</h4>
                    <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 10px;">
                        ${judge.credentials || 'No credentials provided'}
                    </div>
                </div>
            </div>
            <br>
            <div style="text-align: center;">
                <button onclick="showViewJudges()" style="padding: 12px 20px; background: #6c757d; color: white; border: none; border-radius: 8px; cursor: pointer;">← Back to Judges</button>
            </div>
        `;
    })
    .catch(error => {
        console.error('Error fetching judge details:', error);
        alert('Error loading judge details');
    });
}

// Show Reports
function showReports() {
    document.getElementById("content").innerHTML = `
        <h2>📊 Enhanced Reports & Analytics</h2>
        
        <div style="background: #e7f3ff; border: 2px solid #2196F3; border-radius: 8px; padding: 15px; margin: 20px 0;">
            <strong>📋 Staff Reporting Features:</strong>
            <ul style="margin-top: 10px; color: #1976d2;">
                <li>Competition participation statistics</li>
                <li>Registration status summaries</li>
                <li>Event type breakdowns</li>
                <li>Judge assignment overview</li>
                <li>Participant demographic analysis</li>
            </ul>
        </div>
        
        <div style="margin-bottom: 20px;">
            <label for="reportCompetition" style="font-weight: 600; color: #800020;">Select Competition for Report:</label>
            <select id="reportCompetition" onchange="generateReport()" style="margin-left: 10px; padding: 8px 12px; border: 2px solid #ddd; border-radius: 5px;">
                <option value="">Choose Competition</option>
            </select>
        </div>
        
        <div id="reportContent">
            <div style="text-align: center; padding: 40px; background: #f8f9fa; border-radius: 8px;">
                <div style="font-size: 48px; margin-bottom: 20px;">📊</div>
                <h3>Select a Competition</h3>
                <p>Choose a competition from the dropdown above to generate detailed reports.</p>
            </div>
        </div>
    `;

    // Load competitions for report dropdown
    fetch('http://localhost:3002/competitions')
    .then(response => response.json())
    .then(competitions => {
        const select = document.getElementById("reportCompetition");
        competitions.forEach(competition => {
            const option = document.createElement("option");
            option.value = competition.competition_id;
            option.textContent = `${competition.competition_name} ${competition.is_pageant ? '👑' : '🎪'}`;
            select.appendChild(option);
        });
    })
    .catch(error => {
        console.error('Error loading competitions:', error);
    });
}

function generateReport() {
    const competitionId = document.getElementById("reportCompetition").value;
    if (!competitionId) {
        document.getElementById("reportContent").innerHTML = `
            <div style="text-align: center; padding: 40px; background: #f8f9fa; border-radius: 8px;">
                <div style="font-size: 48px; margin-bottom: 20px;">📊</div>
                <h3>Select a Competition</h3>
                <p>Choose a competition from the dropdown above to generate detailed reports.</p>
            </div>
        `;
        return;
    }

    document.getElementById("reportContent").innerHTML = `
        <div style="text-align: center; padding: 40px;">
            <div style="font-size: 24px;">⏳</div>
            <p>Generating comprehensive report...</p>
        </div>
    `;

    // Fetch report data
    fetch(`http://localhost:3002/competition-report/${competitionId}`)
    .then(response => response.json())
    .then(data => {
        if (!data.success) {
            throw new Error('Failed to generate report');
        }

        const competition = data.competition;
        const stats = data.statistics;
        const eventIcon = competition.is_pageant ? '👑' : '🎪';

        let reportHtml = `
            <div class="dashboard-card" style="text-align: left;">
                <h3>${competition.competition_name} ${eventIcon} - Comprehensive Report</h3>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin: 20px 0;">
                    <div>
                        <h4 style="color: #800020; border-bottom: 1px solid #800020; padding-bottom: 5px;">Competition Details</h4>
                        <p><strong>Event Type:</strong> ${competition.type_name} ${eventIcon}</p>
                        <p><strong>Date:</strong> ${competition.competition_date}</p>
                        <p><strong>Category:</strong> ${competition.is_pageant ? 'Beauty Pageant Event' : 'Performance Competition'}</p>
                    </div>
                    <div>
                        <h4 style="color: #800020; border-bottom: 1px solid #800020; padding-bottom: 5px;">Quick Statistics</h4>
                        <p><strong>Total Participants:</strong> ${stats.participants.total}</p>
                        <p><strong>Assigned Judges:</strong> ${stats.judges.total_judges}</p>
                        <p><strong>Participants Scored:</strong> ${stats.scoring.participants_scored || 0}</p>
                    </div>
                </div>
                
                ${competition.event_description ? `
                    <div style="margin-bottom: 20px;">
                        <h4 style="color: #800020; border-bottom: 1px solid #800020; padding-bottom: 5px;">Event Description</h4>
                        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                            ${competition.event_description}
                        </div>
                    </div>
                ` : ''}
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px;">
                <div class="dashboard-card" style="text-align: left;">
                    <h4 style="color: #800020; margin-bottom: 15px;">💰 Registration Status Breakdown</h4>
                    <div style="display: grid; gap: 10px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: #d4edda; border-radius: 5px;">
                            <span><strong>✅ Paid:</strong></span>
                            <span style="font-weight: bold; color: #28a745;">${stats.participants.paid} participants</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: #fff3cd; border-radius: 5px;">
                            <span><strong>⏳ Pending:</strong></span>
                            <span style="font-weight: bold; color: #ffc107;">${stats.participants.pending} participants</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: #d1ecf1; border-radius: 5px;">
                            <span><strong>🎟️ Waived:</strong></span>
                            <span style="font-weight: bold; color: #17a2b8;">${stats.participants.waived} participants</span>
                        </div>
                    </div>
                    
                    <div style="margin-top: 15px; padding: 10px; background: #e2e3e5; border-radius: 5px; text-align: center;">
                        <strong>Total Registered: ${stats.participants.total} participants</strong>
                    </div>
                </div>
                
                <div class="dashboard-card" style="text-align: left;">
                    <h4 style="color: #800020; margin-bottom: 15px;">📊 Scoring Progress</h4>
                    ${stats.scoring.participants_scored > 0 ? `
                        <div style="display: grid; gap: 10px;">
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: #d4edda; border-radius: 5px;">
                                <span><strong>Participants Scored:</strong></span>
                                <span style="font-weight: bold; color: #28a745;">${stats.scoring.participants_scored}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: #e2e3e5; border-radius: 5px;">
                                <span><strong>Average Score:</strong></span>
                                <span style="font-weight: bold; color: #800020;">${parseFloat(stats.scoring.average_score).toFixed(2)}/100</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: #d1ecf1; border-radius: 5px;">
                                <span><strong>Total Scorings:</strong></span>
                                <span style="font-weight: bold; color: #17a2b8;">${stats.scoring.scored_combinations}</span>
                            </div>
                        </div>
                    ` : `
                        <div style="text-align: center; padding: 20px; background: #fff3cd; border-radius: 8px;">
                            <h5>⏳ Scoring Not Started</h5>
                            <p>No scores have been submitted yet. Judges need to complete their evaluations.</p>
                        </div>
                    `}
                </div>
            </div>
            
            <div style="margin-top: 30px; text-align: center;">
                <button onclick="printReport()" style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; margin: 5px;">
                    🖨️ Print Report
                </button>
                <button onclick="exportReportData(${competitionId})" style="background: linear-gradient(135deg, #17a2b8 0%, #138496 100%); color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; margin: 5px;">
                    💾 Export Data
                </button>
            </div>
        `;

        document.getElementById("reportContent").innerHTML = reportHtml;
    })
    .catch(error => {
        console.error('Error generating report:', error);
        document.getElementById("reportContent").innerHTML = `
            <div style="text-align: center; padding: 40px; background: #f8d7da; border: 2px solid #dc3545; border-radius: 8px;">
                <div style="font-size: 48px; margin-bottom: 20px;">❌</div>
                <h3>Error Generating Report</h3>
                <p>Unable to generate the report. Please try again later.</p>
            </div>
        `;
    });
}

// Print Report Function
function printReport() {
    window.print();
}

// Export Report Data (placeholder)
function exportReportData(competitionId) {
    alert('Export functionality will be available soon. Data can be exported to CSV or PDF format.');
}

// Show Scoring Overview
function showScoringOverview() {
    document.getElementById("content").innerHTML = `
        <h2>📋 Scoring Progress Overview</h2>
        <p style="margin-bottom: 20px;">Monitor the scoring progress across all competitions.</p>
        
        <div id="scoringOverview">
            <div style="text-align: center; padding: 40px;">
                <div style="font-size: 24px;">⏳</div>
                <p>Loading scoring overview...</p>
            </div>
        </div>
    `;

    // This would fetch scoring overview data from the server
    // For now, showing a placeholder
    setTimeout(() => {
        document.getElementById("scoringOverview").innerHTML = `
            <div style="background: #fff3cd; border: 2px solid #ffc107; border-radius: 8px; padding: 20px; text-align: center;">
                <h3>🚧 Feature Coming Soon</h3>
                <p>Comprehensive scoring overview with real-time progress tracking will be available in the next update.</p>
                <p>Current features available:</p>
                <ul style="text-align: left; max-width: 400px; margin: 0 auto;">
                    <li>Competition-specific reports</li>
                    <li>Registration status tracking</li>
                    <li>Participant management</li>
                    <li>Judge assignment viewing</li>
                </ul>
            </div>
        `;
    }, 1000);
}

// Additional utility functions for staff dashboard
function updateParticipantStatus(participantId, status) {
    fetch(`http://localhost:3002/update-participant/${participantId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            registration_fee: status
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Participant status updated successfully!');
            loadParticipants(); // Reload the participants list
        } else {
            alert('Error: ' + data.error);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error updating participant status');
    });
}

// Quick stats function for dashboard
function loadDashboardStats() {
    Promise.all([
        fetch('http://localhost:3002/competitions').then(r => r.json()),
        fetch('http://localhost:3002/participants').then(r => r.json()),
        fetch('http://localhost:3002/judges').then(r => r.json())
    ])
    .then(([competitions, participants, judges]) => {
        const stats = {
            total_competitions: competitions.length,
            total_participants: participants.length,
            total_judges: judges.length,
            paid_participants: participants.filter(p => p.registration_fee === 'paid').length,
            pending_participants: participants.filter(p => p.registration_fee === 'pending').length
        };
        
        // Update dashboard with stats if needed
        console.log('Dashboard stats loaded:', stats);
    })
    .catch(error => {
        console.error('Error loading dashboard stats:', error);
    });
}

// Initialize staff dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (typeof showDashboard !== 'undefined') {
        showDashboard();
        loadDashboardStats();
    }
});