const navButtons = document.querySelectorAll('[data-page]');
const pages = document.querySelectorAll('.page');
const crumb = document.getElementById('crumb');
const sidebar = document.getElementById('sidebar');
const toast = document.getElementById('toast');

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function navigate(page) {
  pages.forEach(p => p.classList.toggle('active-page', p.id === `page-${page}`));
  document.querySelectorAll('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  const active = document.querySelector(`.nav-link[data-page="${page}"]`);
  crumb.textContent = active ? active.textContent.trim().replace(/\s+/g, ' ') : page.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  sidebar.classList.remove('open');
  window.scrollTo({top: 0, behavior: 'smooth'});
}
navButtons.forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.page)));
document.getElementById('menuToggle').addEventListener('click', () => sidebar.classList.toggle('open'));
document.getElementById('notificationBtn').addEventListener('click', () => showToast('You are all caught up!'));

const today = new Date();
document.getElementById('todayLabel').textContent = today.toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric'});
const waterKey = 'ahara360-water';
let water = Number(localStorage.getItem(waterKey) || 3);
function updateWater() {
  const litres = (water * 0.5).toFixed(1);
  document.getElementById('waterValue').innerHTML = `${litres} <small>/ ${document.getElementById('waterGoal')?.value || '2.5'} L</small>`;
  document.querySelectorAll('#waterDrops span').forEach((drop, i) => drop.classList.toggle('filled', i < Math.min(water, 5)));
}
updateWater();
document.getElementById('addWater').addEventListener('click', () => {
  water = Math.min(5, water + 1);
  localStorage.setItem(waterKey, water);
  updateWater();
  showToast('A glass of water added. Nice work!');
});
document.getElementById('waterGoal').addEventListener('change', updateWater);

const foodEntries = JSON.parse(localStorage.getItem('ahara360-food') || '[]');
function renderFoods() {
  const target = document.getElementById('foodEntries');
  target.innerHTML = foodEntries.length ? '' : '<p class="empty-state">No additional foods logged yet. Add your first item above.</p>';
  foodEntries.forEach(item => {
    const row = document.createElement('div');
    row.className = 'entry-row';
    const info = document.createElement('div');
    const name = document.createElement('strong'); name.textContent = item.name;
    const meta = document.createElement('small'); meta.textContent = item.meal;
    const kcal = document.createElement('span'); kcal.className = 'entry-cal'; kcal.textContent = `${item.calories} kcal`;
    info.append(name, meta); row.append(info, kcal); target.prepend(row);
  });
}
renderFoods();
document.getElementById('foodForm').addEventListener('submit', e => {
  e.preventDefault();
  foodEntries.push({name:document.getElementById('foodName').value.trim(), calories:Number(document.getElementById('foodCalories').value), meal:document.getElementById('foodMeal').value});
  localStorage.setItem('ahara360-food', JSON.stringify(foodEntries));
  renderFoods(); e.target.reset(); showToast('Food entry added to this demo session.');
});

document.querySelectorAll('.dose-action').forEach(button => button.addEventListener('click', () => {
  button.textContent = 'Taken ✓'; button.disabled = true;
  button.previousElementSibling.textContent = 'Taken';
  button.previousElementSibling.style.background = '#eaf5ed';
  button.previousElementSibling.style.color = '#4d9667';
  showToast('Dose marked as taken in this demo.');
}));
document.getElementById('addMedicineBtn').addEventListener('click', () => {
  const name = prompt('Enter the medicine name (as prescribed):');
  if (!name || !name.trim()) return;
  const row = document.createElement('div'); row.className = 'medicine-row';
  row.innerHTML = '<span class="medicine-icon">✚</span><div><strong></strong><small>Schedule entered by you · Timing not set</small></div><span class="dose-status">Pending</span><button class="outline-btn dose-action">Mark taken</button>';
  row.querySelector('strong').textContent = name.trim();
  row.querySelector('button').addEventListener('click', e => { e.currentTarget.textContent='Taken ✓'; e.currentTarget.disabled=true; row.querySelector('.dose-status').textContent='Taken'; showToast('Dose marked as taken in this demo.'); });
  document.getElementById('medicineList').append(row); showToast('Medicine added to the demo list.');
});

document.getElementById('reportForm').addEventListener('submit', e => {
  e.preventDefault();
  const title = document.getElementById('reportTitle').value.trim();
  const category = document.getElementById('reportCategory').value;
  const date = document.getElementById('reportDate').value;
  const row = document.createElement('div'); row.className = 'record-row';
  row.innerHTML = '<span class="file-icon">DOC</span><div><strong></strong><small></small></div><span class="record-tag">Session</span>';
  row.querySelector('strong').textContent = title;
  row.querySelector('small').textContent = `${category} · ${new Date(date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}`;
  document.getElementById('reportEntries').prepend(row); e.target.reset(); showToast('Record added for this session only.');
});

const mealIdeas = [
  ['Vegetable upma + plain curd','Millet roti + chana masala + salad','Seasonal fruit + handful of nuts','Moong dal khichdi + cucumber raita'],
  ['Idli + sambar + fruit','Brown rice + rajma + carrot salad','Roasted makhana + buttermilk','Phulkas + palak paneer + vegetables'],
  ['Besan chilla + mint chutney','Jowar roti + mixed dal + beans poriyal','Sprouts chaat','Vegetable pulao + plain curd']
];
document.getElementById('shuffleMeals').addEventListener('click', () => {
  const ideas = mealIdeas[Math.floor(Math.random()*mealIdeas.length)];
  const labels = ['Breakfast','Lunch','Evening snack','Dinner'];
  const emojis = ['☀','🥗','☕','☾'];
  document.getElementById('plannedMeals').innerHTML = '';
  ideas.forEach((idea,i) => {
    const item = document.createElement('div');
    item.innerHTML = `<span>${emojis[i]}</span><section><b>${labels[i]}</b><strong></strong><small>Meal idea · Adjust portions to your needs</small></section>`;
    item.querySelector('strong').textContent = idea;
    document.getElementById('plannedMeals').append(item);
  });
  showToast('Fresh meal ideas are ready!');
});

const chatForm = document.getElementById('chatForm');
function addChat(text, type) {
  const bubble = document.createElement('div'); bubble.className = `chat-bubble ${type}`; bubble.textContent = text;
  document.getElementById('chatMessages').append(bubble);
  bubble.scrollIntoView({behavior:'smooth', block:'nearest'});
}
function getDemoReply(message) {
  const m = message.toLowerCase();
  if (m.includes('fiber') || m.includes('snack')) return 'Try roasted chana, fruit with nuts, sprouts chaat or vegetable sundal. Add variety and choose portions that suit your appetite and needs.';
  if (m.includes('breakfast')) return 'Some balanced ideas are vegetable poha with curd, idli with sambar, oats with fruit and nuts, or besan chilla with chutney.';
  if (m.includes('water') || m.includes('hydr')) return 'Fluid needs vary with activity, climate and health. Keep water accessible and drink regularly; follow your clinician’s advice if you have a condition that affects fluid intake.';
  if (m.includes('calorie') || m.includes('weight')) return 'Energy needs are individual and depend on many factors. A sustainable routine with varied foods is generally more useful than focusing on one number. A registered dietitian can help set a suitable target.';
  return 'That’s a thoughtful question. I can share general nutrition information and meal ideas, but I can’t diagnose health conditions or recommend medicines. For personal medical advice, please speak with a qualified healthcare professional.';
}
chatForm.addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('chatText');
  const message = input.value.trim(); if (!message) return;
  addChat(message, 'user'); input.value = '';
  setTimeout(() => addChat(getDemoReply(message), 'bot'), 350);
});
document.querySelectorAll('.suggestion').forEach(button => button.addEventListener('click', () => {
  document.getElementById('chatText').value = button.textContent;
  chatForm.requestSubmit();
}));

document.getElementById('clearDemo').addEventListener('click', () => {
  if (!confirm('Clear water and food entries saved by this demo in this browser?')) return;
  localStorage.removeItem(waterKey); localStorage.removeItem('ahara360-food'); water = 3;
  location.reload();
});
