(() => {
  'use strict';
  const API = 'http://localhost:8080/api';
  const state = { role: null, student: null, facilities: [], bookings: [], selectedHours: [] };
  const $ = (selector) => document.querySelector(selector);
  const message = (selector, text = '', type = '') => { const el = $(selector); el.textContent = text; el.className = `message ${type}`; };
  const normalizeId = (id) => id.trim().toUpperCase();

  async function request(path, options = {}) {
    try {
      const response = await fetch(`${API}${path}`, { headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
      return data;
    } catch (error) { throw new Error(error.message || 'Cannot reach the backend.'); }
  }
  function setBackendStatus(online) { const el = $('#backend-status'); el.className = `status-pill ${online ? 'is-online' : 'is-offline'}`; el.innerHTML = `<i></i>${online ? 'System online' : 'Backend offline'}`; }
  async function checkBackend() { try { await request('/facilities'); setBackendStatus(true); } catch { setBackendStatus(false); } }
  function today() { return new Date().toISOString().slice(0, 10); }
  function showRole(role) { state.role = role; $('#login-gate').hidden = true; $('#student-view').hidden = role !== 'student'; $('#admin-view').hidden = role !== 'admin'; $('#logout-button').hidden = false; }
  function logout() { state.role = null; state.student = null; state.selectedHours = []; $('#student-view').hidden = true; $('#admin-view').hidden = true; $('#login-gate').hidden = false; $('#student-id').value = ''; $('#admin-password').value = ''; message('#login-message'); }
  function renderFacilities() { const select = $('#facility-id'); select.innerHTML = state.facilities.map(f => `<option value="${f.id}">${f.name} · ${f.capacity} people</option>`).join(''); }
  function occupiedHours() {
    const facilityId = $('#facility-id').value, date = $('#booking-date').value;
    const hours = new Set();
    state.bookings.filter(b => b.facilityId === facilityId && b.date === date && ['CONFIRMED', 'CHECKED_IN'].includes(b.status)).forEach(b => { for (let h = b.startHour; h < b.endHour; h += 1) hours.add(h); });
    return hours;
  }
  function renderAvailability() {
    const bar = $('#availability-bar');
    if (!$('#facility-id').value || !$('#booking-date').value) { bar.innerHTML = ''; return; }
    const occupied = occupiedHours();
    state.selectedHours = state.selectedHours.filter(h => !occupied.has(h));
    bar.innerHTML = '';
    for (let hour = 7; hour < 22; hour += 1) {
      const button = document.createElement('button'); button.type = 'button'; button.className = `hour-slot${state.selectedHours.includes(hour) ? ' selected' : ''}`; button.textContent = `${String(hour).padStart(2, '0')}:00`; button.disabled = occupied.has(hour); button.title = button.disabled ? 'Occupied' : `Select ${hour}:00–${hour + 1}:00`; button.addEventListener('click', () => selectHour(hour)); bar.append(button);
    }
    const free = 15 - occupied.size; $('#availability-summary').textContent = `${free} of 15 hours available`;
    updateBookingButton();
  }
  function selectHour(hour) {
    const selected = state.selectedHours;
    if (selected.includes(hour)) { state.selectedHours = []; }
    else if (!selected.length) { state.selectedHours = [hour]; }
    else {
      const min = Math.min(...selected), max = Math.max(...selected);
      if (hour === min - 1 || hour === max + 1) state.selectedHours = [...selected, hour].sort((a, b) => a - b);
      else state.selectedHours = [hour];
    }
    renderAvailability();
  }
  function updateBookingButton() { const hours = state.selectedHours; const selected = $('#selected-time'); $('#book-button').disabled = !hours.length; selected.textContent = hours.length ? `${String(Math.min(...hours)).padStart(2, '0')}:00 – ${String(Math.max(...hours) + 1).padStart(2, '0')}:00` : 'No time selected'; }
  function creditLabel(score) { return score >= 50 ? 'Eligible to book' : 'Booking restricted'; }
  function renderStudent(profile) {
    $('#student-name').textContent = profile.name || profile.studentId; $('#credit-score').textContent = profile.creditScore; $('#credit-status').textContent = creditLabel(profile.creditScore); $('#credit-status').style.background = profile.creditScore >= 50 ? '' : '#fff0f0'; $('#credit-status').style.color = profile.creditScore >= 50 ? '' : '#a92c2c';
    const history = $('#credit-history'); history.innerHTML = '';
    if (!profile.history?.length) history.innerHTML = '<li class="empty-state">No credit activity yet.</li>';
    else profile.history.slice().reverse().forEach(item => { const li = document.createElement('li'); li.innerHTML = `<span>${item.reason}<br><small>${item.timestamp.replace('T', ' ')}</small></span><strong class="history-delta ${item.delta >= 0 ? 'plus' : 'minus'}">${item.delta >= 0 ? '+' : ''}${item.delta}</strong>`; history.append(li); });
  }
  function renderStudentBookings() {
    const list = $('#student-bookings'), mine = state.bookings.filter(b => b.studentId === state.student.studentId); list.innerHTML = '';
    if (!mine.length) { list.innerHTML = '<p class="muted">You have no bookings yet.</p>'; return; }
    const names = Object.fromEntries(state.facilities.map(f => [f.id, f.name]));
    mine.sort((a,b) => `${b.date}${b.startHour}`.localeCompare(`${a.date}${a.startHour}`)).forEach(booking => { const el = $('#booking-template').content.cloneNode(true); $('.booking-facility', el).textContent = names[booking.facilityId] || booking.facilityId; $('.booking-details', el).textContent = `${booking.date} · ${booking.startHour}:00–${booking.endHour}:00 · ${booking.groupSize} person${booking.groupSize === 1 ? '' : 's'}`; $('.booking-status', el).textContent = booking.status.replaceAll('_', ' '); const checkin = $('.checkin-button', el); if (booking.status !== 'CONFIRMED') checkin.remove(); else checkin.addEventListener('click', () => checkIn(booking.bookingId)); list.append(el); });
  }
  async function loadStudentData() { const [profile, bookings] = await Promise.all([request(`/student?studentId=${encodeURIComponent(state.student.studentId)}`), request('/bookings')]); state.student = profile; state.bookings = bookings; renderStudent(profile); renderAvailability(); renderStudentBookings(); }
  async function checkIn(bookingId) { try { await request('/checkin', { method: 'POST', body: JSON.stringify({ bookingId, studentId: state.student.studentId }) }); await loadStudentData(); message('#booking-message', 'Checked in successfully.', 'success'); } catch (e) { message('#booking-message', e.message, 'error'); } }
  function stat(label, value) { return `<article class="stat"><strong>${value ?? '—'}</strong><span>${label}</span></article>`; }
  async function loadAdminData() { const [stats, insight] = await Promise.all([request('/stats'), request('/ai-insights')]); $('#stats-grid').innerHTML = stat('Total bookings', stats.totalBookings) + stat('Checked in', `${stats.checkedInCount} (${Number(stats.checkedInPercentage).toFixed(0)}%)`) + stat('No-shows', `${stats.noShowCount} (${Number(stats.noShowPercentage).toFixed(0)}%)`) + stat('Peak hour', stats.peakHour >= 0 ? `${String(stats.peakHour).padStart(2, '0')}:00` : 'No data'); $('#ai-insights').textContent = insight.insights || 'No insight available.'; }
  async function loginStudent(event) { event.preventDefault(); const studentId = normalizeId($('#student-id').value); if (!/^S\d{3}$/.test(studentId)) return message('#login-message', 'Enter a student ID from S001 to S999.', 'error'); try { const profile = await request(`/student?studentId=${encodeURIComponent(studentId)}`); state.student = profile; const [facilities, bookings] = await Promise.all([request('/facilities'), request('/bookings')]); state.facilities = facilities; state.bookings = bookings; $('#booking-date').value = today(); renderFacilities(); renderStudent(profile); renderAvailability(); renderStudentBookings(); showRole('student'); } catch (e) { message('#login-message', e.message, 'error'); } }
  async function loginAdmin(event) { event.preventDefault(); if ($('#admin-password').value !== 'admin123') return message('#login-message', 'Incorrect demo password.', 'error'); try { await loadAdminData(); showRole('admin'); } catch (e) { message('#login-message', e.message, 'error'); } }
  $('#student-login-form').addEventListener('submit', loginStudent); $('#admin-login-form').addEventListener('submit', loginAdmin);
  document.querySelectorAll('[data-login-role]').forEach(button => button.addEventListener('click', () => { const admin = button.dataset.loginRole === 'admin'; document.querySelectorAll('[data-login-role]').forEach(tab => { tab.classList.toggle('active', tab === button); tab.setAttribute('aria-selected', tab === button); }); $('#student-login-form').hidden = admin; $('#admin-login-form').hidden = !admin; message('#login-message'); }));
  $('#logout-button').addEventListener('click', logout); $('#refresh-student').addEventListener('click', () => loadStudentData().catch(e => message('#booking-message', e.message, 'error'))); $('#refresh-admin').addEventListener('click', () => loadAdminData().catch(e => message('#credit-message', e.message, 'error')));
  $('#facility-id').addEventListener('change', () => { state.selectedHours = []; renderAvailability(); }); $('#booking-date').addEventListener('change', () => { state.selectedHours = []; renderAvailability(); });
  $('#booking-form').addEventListener('submit', async event => { event.preventDefault(); if (!state.selectedHours.length) return; const startHour = Math.min(...state.selectedHours), endHour = Math.max(...state.selectedHours) + 1; try { await request('/bookings', { method: 'POST', body: JSON.stringify({ studentId: state.student.studentId, facilityId: $('#facility-id').value, date: $('#booking-date').value, startHour, endHour, groupSize: Number($('#group-size').value) }) }); state.selectedHours = []; await loadStudentData(); message('#booking-message', 'Booking confirmed.', 'success'); } catch (e) { await loadStudentData().catch(() => {}); message('#booking-message', e.message, 'error'); } });
  $('#timeout-button').addEventListener('click', async () => { try { const result = await request('/simulate-timeout', { method: 'POST' }); await loadAdminData(); message('#timeout-message', `${result.releasedCount} booking${result.releasedCount === 1 ? '' : 's'} released.`, 'success'); } catch (e) { message('#timeout-message', e.message, 'error'); } });
  $('#credit-form').addEventListener('submit', async event => { event.preventDefault(); try { const profile = await request('/admin/credit', { method: 'POST', body: JSON.stringify({ studentId: normalizeId($('#credit-student-id').value), newScore: Number($('#new-score').value), reason: $('#credit-reason').value.trim() || 'Manual adjustment by Admin' }) }); message('#credit-message', `${profile.studentId} updated to ${profile.creditScore}.`, 'success'); $('#credit-form').reset(); } catch (e) { message('#credit-message', e.message, 'error'); } });
  checkBackend();
})();
