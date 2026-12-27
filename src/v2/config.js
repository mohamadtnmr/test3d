// Plan 2: the suites are scattered. Each has its own corner, approach, garden and proportions.
export const NAME = 'Plan 2', SUB = 'One floor, three suites that never meet, 19 × 63 metres';
export const BOX = { // room box per zone for parallax-corrected reflections: min, max, capture point
  liv: [[-8.2, .45, 13.2], [8.1, 3.75, 25.1], [.4, 1.7, 21.2]], wat: [[-8.1, .45, 13.2], [-4, 3.75, 18], [-6, 1.7, 14.9]], lib: [[-8.2, .45, 25.2], [-1.4, 3.35, 31.2], [-3, 1.7, 29.2]], prim: [[-8.2, .45, 40.5], [-1.4, 3.35, 45.9], [-4.6, 1.7, 44]],
  spa: [[-6.6, .45, 31.4], [-1.4, 3.35, 35.7], [-2.6, 1.6, 33.6]], grv: [[.6, .45, 48.3], [5.5, 3.35, 52.2], [2.8, 1.7, 51.2]], bel: [[-4.4, 4.25, 13.2], [6.8, 7, 18.6], [1, 5.7, 16]], lodge: [[4.6, .45, .3], [9.25, 3.1, 7.3], [6.9, 1.6, 4.2]],
};
export const INSIDE = [[-8.2, 0, 13.1, 8.1, 4, 25.1], [-8.2, 0, 25, -1.4, 3.4, 31.3], [-8.2, 0, 31.2, -6.6, 3.4, 46], [-6.7, 0, 35.8, -1.4, 3.4, 46], [.6, 0, 48.2, 8.6, 3.4, 52.2], [-4.4, 4.3, 13.1, 6.8, 9, 18.6], [4.6, 0, .3, 9.4, 3, 7.3]];
export const GO = { Carport: 'arrival', "Caretaker's lodge": 'lodge', 'Olive court': 'court', Foyer: 'foyer', 'Guest WC': 'wc', Laundry: 'kitchen', Kitchen: 'kitchen', Living: 'living', Dining: 'dining', 'Water suite': 'water', Library: 'library', 'Sauna & spa': 'spa', 'Primary suite': 'primary', 'Grove suite': 'grovesuite', Pool: 'pool', Jacuzzi: 'jacuzzi', 'Fire garden': 'fire', 'Grove (10 m)': 'grove' }; // room -> viewpoint
export const SHORT = { "Caretaker's lodge": 'Lodge', 'Guest WC': 'WC', 'Primary suite': 'Primary suite', 'Sauna & spa': 'Sauna, spa', 'Grove (10 m)': 'Grove, 10 m', Laundry: '' }; // plan labels
export const EXTRA = [['court', 'w', -9.25, 8.8, 8.45, 3.95], ['veranda', '', -1.3, 25.2, 10.4, 3.6]];
