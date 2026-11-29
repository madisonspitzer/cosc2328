// HW11 – COSC 2328 – Professor McCurry
// Implemented by: Madison Spitzer
// hw11-script.js | Monster Arena – AJAX + My Team

// 11.8: Load Roster

function loadRoster() {
    fetch('/api/hw11/monsters', {
        credentials: 'same-origin'
    })
        .then(res => res.json())
        .then(monsters => {
            const roster = document.getElementById('roster');
            roster.innerHTML = '';ç
            
            const team = [];

            monsters.forEach(m => {
                const card = document.createElement('div');
                card.className = 'monster-card';

                if (m.onMyTeam) {
                    card.classList.add('on-team');
                    team.push(m.name);
                }

                card.innerHTML = `
                    <strong></strong>
                    <em></em>
                    <span></span>

                    <div class="card-actions">
                        <button class="team-btn"
                            data-id="${m.id}"
                            data-on="${m.onMyTeam}">
                            ${m.onMyTeam ? '★ Remove' : '☆ Add to Team'}
                        </button>

                        <button class="retire-inline-btn"
                            data-id="${m.id}">
                            Retire
                        </button>
                    </div>
                `;

                card.querySelector('strong').textContent = m.name;
                card.querySelector('em').textContent = m.species;
                card.querySelector('span').textContent =
                    `ID: ${m.id} | ATK ${m.attack} | DEF ${m.defense} | HP ${m.hp}`;

                roster.appendChild(card);
            });

            // Update My Team

            const panel = document.getElementById('team-panel');

            if (team.length > 0) {
                panel.textContent =
                    `My Team (${team.length}): ${team.join(', ')}`;
            } else {
                panel.textContent = 'No monsters on your team yet.';
            }

            // Add and remove team members

            document.querySelectorAll('.team-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.id;
                    const onTeam = btn.dataset.on === 'true';

                    const url = onTeam
                        ? '/api/hw11/team/remove'
                        : '/api/hw11/team/add';

                    fetch(url, {
                        method: 'POST',
                        credentials: 'same-origin',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ id })
                    })
                        .then(res => {
                            if (res.ok) {
                                loadRoster();
                            }
                        })
                        .catch(err => console.error(err));
                });
            });

            // Inline retire buttons

            document.querySelectorAll('.retire-inline-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    retireMonster(btn.dataset.id);
                });
            });
        })
        .catch(err => console.error(err));
}

loadRoster();


// 11.9: Recruit Form

document.getElementById('recruit-form').addEventListener('submit', event => {
    event.preventDefault();

    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData);

    fetch('/api/hw11/monsters', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
        .then(res => res.json())
        .then(result => {
            document.getElementById('status').textContent =
                result.message || result.error;

            if (!result.error) {
                event.target.reset();
                loadRoster();
            }
        })
        .catch(err => console.error(err));
});


// 11.9: Retire Monster

function retireMonster(id) {
    fetch('/api/hw11/monsters/' + id, {
        method: 'DELETE',
        credentials: 'same-origin'
    })
        .then(res => res.json().then(data => ({
            ok: res.ok,
            data
        })))
        .then(({ ok, data }) => {
            document.getElementById('status').textContent =
                data.message || data.error;

            if (ok) {
                document.getElementById('retire-id').value = '';
                loadRoster();
            }
        })
        .catch(err => console.error(err));
}


// 11.9: Retire by ID

document.getElementById('retire-btn').addEventListener('click', () => {
    const id = document.getElementById('retire-id').value;

    if (id) {
        retireMonster(id);
    }
});


// 11.10: Clear Team

document.getElementById('clear-team-btn').addEventListener('click', () => {
    fetch('/api/hw11/team/clear', {
        method: 'POST',
        credentials: 'same-origin'
    })
        .then(res => {
            if (res.ok) {
                loadRoster();
            }
        })
        .catch(err => console.error(err));
});