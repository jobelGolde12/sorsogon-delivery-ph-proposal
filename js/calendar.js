// Interactive availability sample. No real booking is created.
(() => {
  const $ = (id) => document.getElementById(id);
  const calendar = $('calendar');
  if (!calendar) return;

  const TIMES = ['9:00 AM', '10:30 AM', '1:00 PM', '2:30 PM', '4:00 PM', '5:30 PM'];
  const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const format = (d, options) => d.toLocaleDateString('en-US', options);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Demo bookings are relative to today so the sample never goes stale.
  const booked = {
    [key(addDays(today, 1))]: ['10:30 AM'],
    [key(addDays(today, 4))]: ['1:00 PM'],
    [key(addDays(today, 6))]: ['9:00 AM', '2:30 PM'],
  };

  let selected = addDays(today, 1);
  let time = '9:00 AM';
  let view = new Date(selected.getFullYear(), selected.getMonth(), 1);

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function renderCalendar() {
    const year = view.getFullYear();
    const month = view.getMonth();
    $('monthTitle').textContent = format(view, { month: 'long', year: 'numeric' });
    $('prevMonth').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);

    const nodes = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => el('span', 'day-name', d));
    for (let i = 0; i < view.getDay(); i++) nodes.push(el('span'));

    const count = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= count; d++) {
      const date = new Date(year, month, d);
      const button = el('button', 'day', d);
      button.type = 'button';
      button.disabled = date < today;
      if (booked[key(date)]) button.classList.add('has-booking');
      button.setAttribute('aria-pressed', String(key(date) === key(selected)));
      button.setAttribute('aria-label', format(date, { weekday: 'long', month: 'long', day: 'numeric' }));
      button.addEventListener('click', () => {
        selected = date;
        time = null;
        renderCalendar();
        renderSlots();
        calendar.querySelector('[aria-pressed="true"]').focus();
      });
      nodes.push(button);
    }
    calendar.replaceChildren(...nodes);
  }

  function renderSlots() {
    const taken = booked[key(selected)] || [];
    $('selectedDateLabel').textContent = format(selected, { weekday: 'long', month: 'short', day: 'numeric' });
    $('slots').replaceChildren(...TIMES.map((t) => {
      const button = el('button', 'slot');
      button.type = 'button';
      if (taken.includes(t)) {
        button.disabled = true;
        button.append(el('s', '', t), el('small', '', 'Booked'));
      } else {
        button.textContent = t;
        button.setAttribute('aria-pressed', String(time === t));
        button.addEventListener('click', () => {
          time = t;
          renderSlots();
          [...$('slots').children].find((b) => b.textContent === t).focus();
        });
      }
      return button;
    }));
    const date = format(selected, { month: 'short', day: 'numeric', year: 'numeric' });
    $('bookingSelection').textContent = `${date}, ${time || 'choose a time'}`;
  }

  const shiftMonth = (step) => {
    view = new Date(view.getFullYear(), view.getMonth() + step, 1);
    renderCalendar();
  };
  $('prevMonth').addEventListener('click', () => shiftMonth(-1));
  $('nextMonth').addEventListener('click', () => shiftMonth(1));

  renderCalendar();
  renderSlots();
})();
