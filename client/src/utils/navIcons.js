import { h } from 'vue'

// Inline SVG icons (stroke style, 24x24) so no external icon dependency is needed.
const icon = (paths) => ({
  name: 'NavIcon',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: 20,
        height: 20,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 1.75,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true'
      },
      paths.map((d) => h('path', { d }))
    )
  }
})

export const navIcons = {
  BarChart3: icon(['M3 3v18h18', 'M8 17V9', 'M13 17V5', 'M18 17v-6']),
  Package: icon([
    'M21 8l-9-5-9 5v8l9 5 9-5V8z',
    'M3.3 7.5L12 12.5l8.7-5',
    'M12 22.5v-10'
  ]),
  ShoppingCart: icon([
    'M3 3h2l2.4 12.2a2 2 0 002 1.6h7.7a2 2 0 002-1.5L21 8H6',
    'M10 21h.01',
    'M18 21h.01'
  ]),
  TrendingUp: icon(['M3 17l6-6 4 4 8-8', 'M15 7h6v6']),
  RefreshCw: icon([
    'M21 12a9 9 0 00-15.5-6.2L3 8',
    'M3 3v5h5',
    'M3 12a9 9 0 0015.5 6.2L21 16',
    'M16 16h5v5'
  ]),
  DollarSign: icon(['M12 2v20', 'M17 6H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6']),
  FileBarChart: icon([
    'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z',
    'M14 2v6h6',
    'M8 18v-4',
    'M12 18v-7',
    'M16 18v-2'
  ]),
  ChevronLeft: icon(['M15 18l-6-6 6-6']),
  Menu: icon(['M4 6h16', 'M4 12h16', 'M4 18h16'])
}
