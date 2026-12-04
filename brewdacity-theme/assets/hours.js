(() => {
  'use strict';

  const badges = Array.from(document.querySelectorAll('[data-open-status]'));
  const table = document.querySelector('[data-hours-table]');
  if (!badges.length && !table) return;

  const dayOrder = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const weekdayKeys = {
    Sun: 'sunday',
    Mon: 'monday',
    Tue: 'tuesday',
    Wed: 'wednesday',
    Thu: 'thursday',
    Fri: 'friday',
    Sat: 'saturday',
  };

  const toMinutes = (value) => {
    if (!value || typeof value !== 'string') return null;
    const parts = value.split(':');
    if (parts.length < 2) return null;
    const hours = Number.parseInt(parts[0], 10);
    const minutes = Number.parseInt(parts[1], 10);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
    return hours * 60 + minutes;
  };

  const formatTime = (minutes) => {
    const total = ((minutes % 1440) + 1440) % 1440;
    const hours24 = Math.floor(total / 60);
    const mins = total % 60;
    const suffix = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 || 12;
    return mins > 0 ? `${hours12}:${String(mins).padStart(2, '0')} ${suffix}` : `${hours12} ${suffix}`;
  };

  const getLocalNow = (timeZone) => {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    const parts = formatter.formatToParts(new Date());
    const weekday = parts.find((part) => part.type === 'weekday');
    const hour = parts.find((part) => part.type === 'hour');
    const minute = parts.find((part) => part.type === 'minute');
    if (!weekday || !hour || !minute) return null;
    return {
      day: weekdayKeys[weekday.value],
      minutes: (Number.parseInt(hour.value, 10) % 24) * 60 + Number.parseInt(minute.value, 10),
    };
  };

  const updateBadge = (badge) => {
    let data;
    try {
      data = JSON.parse(badge.dataset.hours || '{}');
    } catch (error) {
      return;
    }

    if (!data || !data.days || !data.timezone) return;

    let now;
    try {
      now = getLocalNow(data.timezone);
    } catch (error) {
      return;
    }
    if (!now || !now.day) return;

    const today = data.days[now.day];
    let isOpen = false;
    let closes = null;

    if (today && today.open && today.close) {
      const openMinutes = toMinutes(today.open);
      const closeMinutes = toMinutes(today.close);
      if (openMinutes !== null && closeMinutes !== null) {
        const overnight = closeMinutes <= openMinutes;
        isOpen = overnight
          ? now.minutes >= openMinutes || now.minutes < closeMinutes
          : now.minutes >= openMinutes && now.minutes < closeMinutes;
        closes = closeMinutes;
      }
    }

    /* An overnight shift that started yesterday is still open after midnight. */
    if (!isOpen) {
      const dayIndex = dayOrder.indexOf(now.day);
      const previousDay = data.days[dayOrder[(dayIndex + 6) % 7]];
      if (previousDay && previousDay.open && previousDay.close) {
        const previousOpen = toMinutes(previousDay.open);
        const previousClose = toMinutes(previousDay.close);
        if (
          previousOpen !== null &&
          previousClose !== null &&
          previousClose <= previousOpen &&
          now.minutes < previousClose
        ) {
          isOpen = true;
          closes = previousClose;
        }
      }
    }

    const badgeElement = badge.closest('[data-status-badge]') || badge.closest('.badge');
    const dot = badgeElement ? badgeElement.querySelector('[data-status-dot]') : null;

    if (isOpen && closes !== null) {
      const template = badge.dataset.openTemplate || badge.textContent;
      badge.textContent = template.replace('[[time]]', formatTime(closes));
      if (badgeElement) badgeElement.classList.add('is-open');
      if (dot) dot.classList.add('is-on');
    } else {
      badge.textContent = badge.dataset.closedTemplate || badge.textContent;
      if (badgeElement) badgeElement.classList.remove('is-open');
      if (dot) dot.classList.remove('is-on');
    }
  };

  const updateTable = () => {
    if (!table) return;
    const timeZone = table.dataset.timezone || null;
    let now = null;
    try {
      now = timeZone ? getLocalNow(timeZone) : null;
    } catch (error) {
      now = null;
    }
    if (!now || !now.day) return;

    table.querySelectorAll('tr[data-day]').forEach((row) => {
      const isToday = row.dataset.day === now.day;
      row.classList.toggle('is-today', isToday);
      if (isToday) {
        row.setAttribute('aria-current', 'date');
      } else {
        row.removeAttribute('aria-current');
      }
    });
  };

  const refresh = () => {
    badges.forEach(updateBadge);
    updateTable();
  };

  refresh();
  window.setInterval(refresh, 60000);
})();
