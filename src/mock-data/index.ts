// mockWallet.ts
export const mockWallet = {
  address: '0xFAKE123456789',
  assets: [
    { symbol: 'SOL', balance: 3.5, price: 150 },
    { symbol: 'BTC', balance: 0.2, price: 60000 },
    { symbol: 'USDC', balance: 1200, price: 1 },
  ],
};
// export const borrowableAssets = [
//   {
//     symbol: 'USDC',
//     icon: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/usdc.png',
//     maxBorrow: 800,
//     interestRate: 6.5,
//   },
//   {
//     symbol: 'BTC',
//     icon: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/btc.png',
//     maxBorrow: 750,
//     interestRate: 5.2,
//   },
// ];

export const borrowAssets = [
  {
    symbol: 'GHO',
    available: 2.85,
    apyRange: '3.04 - 4.34',
    icon: require('../assests/png/btc.png'),
    isStable: true,
  },
  {
    symbol: 'ETH',
    available: 0.0015939,
    apy: 2.58,
    icon: require('../assests/png/eth.png'),
  },
  {
    symbol: 'USDT',
    available: 2.82,
    apy: 4.16,
    icon: require('../assests/png/usdt.png'),
  },
  {
    symbol: 'WBTC',
    available: 0.0000299,
    apy: 0.49,
    icon: require('../assests/png/wbtc.png'),
  },
  {
    symbol: 'wstETH',
    available: 0.0013262,
    apy: 0.43,
    icon: require('../assests/png/wbtc.png'),
  },
  {
    symbol: 'USDC',
    available: 2.82,
    apy: 4.96,
    icon: require('../assests/png/usdc.png')
  },
  {
    symbol: 'cbBTC',
    available: 0.0000299,
    apy: 0.32,
    icon: require('../assests/png/wbtc.png'),
  },
];
