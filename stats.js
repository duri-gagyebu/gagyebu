/* 소비 분석. 화면과 떨어진 계산만 둔다 (tests/stats.test.js) */
const Stats = (() => {
  const sum = list => list.reduce((s, x) => s + x.amount, 0);
  const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
  const day = date => Number(date.slice(8));
  const lastDay = month => new Date(Date.UTC(...month.split('-').map(Number), 0)).getUTCDate();
  const addMonth = (month, n) => { const [y, m] = month.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7); };
  const cardOf = x => x.card || ({'직접': '직접 적은 돈', '고정': '통장 자동이체'}[x.source] || '카드 확인 안 됨');
  const BIG = 100000; // 이보다 큰 결제는 되풀이되는 소비로 보지 않는다

  /* 많이 쓴 순서로 묶는다. before는 지난달 같은 날까지 쓴 돈 */
  function group(now, before, key) {
    const total = sum(now), names = [...new Set(now.map(key))];
    return names.map(name => {
      const amount = sum(now.filter(x => key(x) === name));
      return {name, amount, rate: total > 0 ? Math.round(amount * 100 / total) : 0, diff: before && amount - sum(before.filter(x => key(x) === name))};
    }).filter(x => x.amount || x.diff).sort((a, b) => b.amount - a.amount);
  }

  /* 이 속도로 쓸 때 월말에 닿을 금액. 고정 지출, 할부, 큰 결제는 되풀이된다고 보지 않는다. 월초 엿새는 자료가 적어 0 */
  const isUsual = x => x.source !== '고정' && !x.split && Math.abs(x.amount) < BIG;
  function forecast(all, planned, today) {
    const passed = day(today), left = lastDay(today.slice(0, 7)) - passed;
    return passed < 7 ? 0 : sum(all) + sum(planned) + sum(all.filter(x => isUsual(x) && day(x.date) <= passed)) / passed * left;
  }
  /* 1일부터 날마다 쌓인 금액. 이번 달은 오늘까지만 */
  function trend(all, month, today) {
    let total = 0;
    return Array.from({length: month === today.slice(0, 7) ? day(today) : lastDay(month)}, (_, i) => { const spent = sum(all.filter(x => day(x.date) === i + 1)); return {day: i + 1, spent, total: total += spent}; });
  }

  /* data: 서버의 stats 응답, who: ''이면 둘이 합쳐서 */
  function analyze(data, month, who, today) {
    const mine = data.items.filter(x => !who || x.who === who), current = month === today.slice(0, 7), days = lastDay(month);
    const until = current ? day(today) : 31, passed = Math.min(until, days);
    const upTo = m => mine.filter(x => x.date.slice(0, 7) === m && day(x.date) <= until);
    // 가계부를 쓰기 시작한 달은 앞부분이 비어 있어서 비교하지 않는다
    const whole = m => data.first && data.first <= m + '-03';
    const all = mine.filter(x => x.date.slice(0, 7) === month), now = upTo(month), last = addMonth(month, -1), before = whole(last) ? upTo(last) : null;
    const past = [1, 2, 3].map(n => addMonth(month, -n)).filter(whole);
    const months = [5, 4, 3, 2, 1, 0].map(n => addMonth(month, -n)).map(m => ({month: m, amount: sum(mine.filter(x => x.date.slice(0, 7) === m))}));

    const tips = [], left = days - passed;
    if (before && sum(before) > 0) {
      const diff = sum(now) - sum(before), when = current ? '지난달 이맘때' : '그 전달';
      if (Math.abs(diff) >= 10000) tips.push({good: diff < 0, title: `${when}보다 ${won(Math.abs(diff))} ${diff > 0 ? '더' : '덜'} 썼어요`, text: `${when}에는 ${won(sum(before))}, ${current ? '지금은' : '이 달에는'} ${won(sum(now))}이에요.`});
    }
    const usual = now.filter(isUsual); // 날마다 되풀이되는 소비
    if (current && !who && data.goal && left > 0) {
      const planned = sum(data.planned), room = data.goal - sum(all) - planned, expected = forecast(all, data.planned, today);
      if (room <= 0) tips.push({title: '이번 달 목표를 다 썼어요', text: planned ? `아직 안 나간 고정 지출 ${won(planned)}까지 더하면 목표보다 ${won(-room)} 많아요. 급하지 않은 지출은 다음 달로 미뤄 보세요.` : '급하지 않은 지출은 다음 달로 미뤄 보세요.'});
      else if (expected > data.goal) tips.push({title: `이대로면 목표를 ${won(expected - data.goal)} 넘어요`, text: `남은 ${left}일은 하루 ${won(Math.floor(room / left / 100) * 100)} 안으로 쓰면 목표를 지킬 수 있어요. 고정 지출과 할부는 미리 뺀 금액이에요.`});
    }
    if (past.length) group(now, null, x => x.category).map(c => ({...c, usual: past.reduce((s, m) => s + sum(upTo(m).filter(x => x.category === c.name)), 0) / past.length}))
      .filter(c => c.name !== '미분류' && c.usual > 0 && c.amount - c.usual >= 30000 && c.amount >= c.usual * 1.3)
      .sort((a, b) => (b.amount - b.usual) - (a.amount - a.usual)).slice(0, 2)
      .forEach(c => tips.push({title: `${c.name}에 평소보다 ${won(c.amount - c.usual)} 더 썼어요`, text: `평소 이맘때는 ${won(c.usual)}, 이번에는 ${won(c.amount)}이에요.${left > 0 ? ' 남은 날은 이 분류부터 줄여 보세요.' : ''}`}));
    const buys = usual.filter(x => x.amount > 0 && x.shop && x.source !== '직접');
    const shop = group(buys, null, x => x.shop).map(s => ({...s, count: buys.filter(x => x.shop === s.name).length})).filter(s => s.count >= 5).sort((a, b) => b.count - a.count)[0];
    if (shop) {
      const each = shop.amount / shop.count, weekly = shop.count / passed * 7;
      tips.push({title: `${shop.name}에서 ${shop.count}번 결제했어요`, text: `모두 ${won(shop.amount)}, 한 번에 평균 ${won(each)}이에요.${weekly >= 2 ? ` 일주일에 한 번만 줄여도 한 달에 약 ${won(Math.round(each * 4 / 1000) * 1000)}을 아껴요.` : ''}`});
    }
    const timed = buys.filter(x => x.time), night = timed.filter(x => x.time >= '21:00' || x.time < '04:00');
    if (night.length >= 5 && sum(night) >= 50000 && sum(night) >= sum(timed) * .25) tips.push({title: `밤 9시 이후에 ${won(sum(night))}을 썼어요`, text: `${night.length}번 결제했고, 평소 소비의 ${Math.round(sum(night) * 100 / sum(timed))}%예요. 밤에는 장바구니에 담아 두고 다음 날 다시 보세요.`});
    if (passed >= 14) {
      const isWeekend = d => [0, 6].includes(new Date(`${month}-${String(d).padStart(2, '0')}T12:00:00Z`).getUTCDay()), dates = Array.from({length: passed}, (_, i) => i + 1), ends = dates.filter(isWeekend).length;
      const weekend = usual.filter(x => isWeekend(day(x.date))), rest = sum(weekend) / ends, work = sum(usual.filter(x => !isWeekend(day(x.date)))) / (passed - ends);
      if (weekend.length >= 4 && work > 0 && rest >= work * 1.5 && rest - work >= 10000) tips.push({title: '주말에 많이 써요', text: `주말은 하루 평균 ${won(rest)}, 평일은 ${won(work)}이에요. 주말에 쓸 돈을 미리 정해 두면 줄이기 쉬워요.`});
    }
    return {total: sum(all), months, categories: group(all, null, x => x.category), cards: group(all, null, cardOf), tips, compared: !!before,
      changes: before ? Object.fromEntries(group([...now, ...before.map(x => ({...x, amount: 0}))], before, x => x.category).map(c => [c.name, c.diff])) : {}};
  }
  return {analyze, forecast, trend, lastDay};
})();
if (typeof module !== 'undefined') module.exports = Stats;
