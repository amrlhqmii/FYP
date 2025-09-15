// Import all alphabet files
import A from './A.js';
import B from './B.js';
import C from './C.js';
import D from './D.js';
import E from './E.js';
import F from './F.js';
import G from './G.js';
import H from './H.js';
import I from './I.js';
import J from './J.js';
import K from './K.js';
import L from './L.js';
import M from './M.js';
import N from './N.js';
import O from './O.js';
import P from './P.js';
import Q from './Q.js';
import R from './R.js';
import S from './S.js';
import T from './T.js';
import U from './U.js';
import V from './V.js';
import W from './W.js';
import X from './X.js';
import Y from './Y.js';
import Z from './Z.js';

// Capitalize helper functions
const capitalizeFirstChar = (str: string): string =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

const capitalizeSentence = (sentence: string): string =>
  sentence ? sentence.charAt(0).toUpperCase() + sentence.slice(1) : '';

const processItems = (items: any[]) =>
  items.map(item => ({
    ...item,
    dialek_kelantan: capitalizeFirstChar(item.dialek_kelantan),
    melayu_moden: capitalizeSentence(item.melayu_moden),
    contoh_ayat_dialek_kelantan: capitalizeSentence(item.contoh_ayat_dialek_kelantan),
    contoh_ayat_melayu_moden: capitalizeSentence(item.contoh_ayat_melayu_moden),
  }));

// Construct and export the glossary object with processed data
const glossaryData = {
  A: processItems(A),
  B: processItems(B),
  C: processItems(C),
  D: processItems(D),
  E: processItems(E),
  F: processItems(F),
  G: processItems(G),
  H: processItems(H),
  I: processItems(I),
  J: processItems(J),
  K: processItems(K),
  L: processItems(L),
  M: processItems(M),
  N: processItems(N),
  O: processItems(O),
  P: processItems(P),
  Q: processItems(Q),
  R: processItems(R),
  S: processItems(S),
  T: processItems(T),
  U: processItems(U),
  V: processItems(V),
  W: processItems(W),
  X: processItems(X),
  Y: processItems(Y),
  Z: processItems(Z),
};

export default glossaryData;
