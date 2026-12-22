let button1 = document.getElementById('calculate');
let form = document.getElementById('customize');
let field = id => document.getElementById(id);

// fields filled in by the calculator. These get worked out again on the next
// click, while anything typed by the user is left alone.
let calculated = new Set();

// each rule: [field to fill in, fields it needs, formula, decimal places]
let rules = [
  ['brewmass', ['water', 'dose', 'LRR'], (water, dose, lrr) => water - dose * lrr, 1],
  ['extraction', ['brewmass', 'tds', 'dose'], (brewmass, tds, dose) => brewmass * tds / dose, 2],
  ['tds', ['extraction', 'dose', 'brewmass'], (extraction, dose, brewmass) => extraction * dose / brewmass, 2],
  ['dose', ['brewmass', 'tds', 'extraction'], (brewmass, tds, extraction) => brewmass * tds / extraction, 2],
  ['water', ['brewmass', 'dose', 'LRR'], (brewmass, dose, lrr) => brewmass + dose * lrr, 2]
];

let calculate = () => {
  calculated.forEach(id => field(id).value = '');
  calculated.clear();

  // one result can unlock another, so keep going until nothing new comes up.
  let found = true;
  while (found) {
    found = false;
    for (let [target, needs, formula, decimals] of rules) {
      if (field(target).value !== '' || needs.some(id => field(id).value === '')) continue;

      let result = formula(...needs.map(id => Number(field(id).value)));
      if (!isFinite(result) || result <= 0) continue;

      field(target).value = result.toFixed(decimals);
      calculated.add(target);
      found = true;
    }
  }
};

form.addEventListener('input', event => calculated.delete(event.target.id));
form.addEventListener('reset', () => calculated.clear());

button1.addEventListener('click', function(event) {
  event.preventDefault();
  calculate();
});
