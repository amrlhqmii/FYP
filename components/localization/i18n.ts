import { I18n } from 'i18n-js';
import en from './en.json';
import bm from './bm.json';
import dk from './dk.json';

// Create a new instance of I18n
const i18n = new I18n({
  en,
  bm,
  dk,
});

// Optional config
i18n.defaultLocale = 'bm';
i18n.locale = 'bm'; // You can update this from AsyncStorage later
i18n.enableFallback = true;

export default i18n;
