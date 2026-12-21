import { createTheme, type MantineColorsTuple } from '@mantine/core';

export const SSVP_COLORS = {
  nationalBlue: '#036AAB',
  vincentianBlue: '#006BA8',
  collarBlue: '#214C8E',
  civicDenim: '#173563',
  callToAidOrange: '#DD6628',
  callToAidOrangeAccessible: '#B84E17',
  cardinalRed: '#8E2929',
  trailheadGreen: '#365C4C',
  cabinPine: '#264035',
  secondhandCyan: '#0F878A',
  givingTeal: '#0C686A',
  bloomingIris: '#5A2A85',
  shelteredPlum: '#3F1F5D',
  bg: '#F5F7FA',
  surface: '#FFFFFF',
  text: '#454545',
  textDark: '#1A1A2E',
  border: '#D1D9E6',
} as const;

const vincentianBlue: MantineColorsTuple = [
  '#e6f4fb',
  '#cce6f6',
  '#99ccec',
  '#66b2e2',
  '#3395d6',
  '#0d7fc4',
  '#006BA8',
  '#214C8E',
  '#173563',
  '#0f2445',
];

const collarBlue: MantineColorsTuple = [
  '#eaeffa',
  '#d3ddf3',
  '#a6bae6',
  '#7795d8',
  '#4e74cc',
  '#335cc0',
  '#214C8E',
  '#1b3f77',
  '#173563',
  '#102447',
];

const civicDenim: MantineColorsTuple = [
  '#e9edf5',
  '#d1d9e8',
  '#a3b4d1',
  '#748eba',
  '#4b6ca3',
  '#30528c',
  '#173563',
  '#132c52',
  '#0f2240',
  '#0a172e',
];

const callToAidOrange: MantineColorsTuple = [
  '#fdf0e9',
  '#f9ddd0',
  '#f2ba9f',
  '#eb966c',
  '#e47b47',
  '#DD6628',
  '#B84E17',
  '#9D4011',
  '#7D320C',
  '#5E2407',
];

const cardinalRed: MantineColorsTuple = [
  '#f9ebeb',
  '#f0d3d3',
  '#dfa5a5',
  '#ce7575',
  '#bc4d4d',
  '#a73434',
  '#8E2929',
  '#782121',
  '#611919',
  '#4a1212',
];

const trailheadGreen: MantineColorsTuple = [
  '#ecf2ef',
  '#d6e3dd',
  '#adc7bc',
  '#82aa99',
  '#5c8e79',
  '#42735f',
  '#365C4C',
  '#264035',
  '#1d3229',
  '#14231c',
];

const secondhandCyan: MantineColorsTuple = [
  '#e6f6f6',
  '#ccebec',
  '#9ad7d9',
  '#66c2c5',
  '#39aeb2',
  '#19999d',
  '#0F878A',
  '#0C686A',
  '#095254',
  '#063b3c',
];

const bloomingIris: MantineColorsTuple = [
  '#f2ebf8',
  '#e2d4ef',
  '#c4a8de',
  '#a57acd',
  '#8851be',
  '#7038a6',
  '#5A2A85',
  '#4b2270',
  '#3F1F5D',
  '#2e1545',
];

export const theme = createTheme({
  primaryColor: 'vincentianBlue',
  primaryShade: 6,
  defaultRadius: 'md',
  focusRing: 'auto',
  fontFamily: "'Arial', 'Inter', 'Helvetica Neue', sans-serif",
  headings: {
    fontFamily: "'Century Gothic', 'Avenir Next', 'Montserrat', sans-serif",
    fontWeight: '700',
  },
  colors: {
    vincentianBlue,
    collarBlue,
    civicDenim,
    callToAidOrange,
    cardinalRed,
    trailheadGreen,
    secondhandCyan,
    bloomingIris,
  },
});
