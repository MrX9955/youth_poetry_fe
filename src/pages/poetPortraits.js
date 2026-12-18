import AhmadFaraz from '../assets/Ahmad Faraz.png';
import AllamaIqbal from '../assets/Allma Iqbal.png';
import AmritaPritam from '../assets/Amrita Pritam.png';
import BashirBadr from '../assets/Bashir Badr.png';
import EdgarAllanPoe from '../assets/Edgar Allan Poe.png';
import EmilyDickinson from '../assets/Emily Dickinson.png';
import FaizAhmedFaiz from '../assets/Faiz Ahmed Faiz.png';
import Gulzar from '../assets/gulzar.png';
import HarivanshRaiBachchan from '../assets/Harivansh Rai Bachan.png';
import JaunElia from '../assets/Jaun Elia.png';
import JohnKeats from '../assets/John Keats.png';
import KabirDas from '../assets/Kabir Das.png';
import KaifiAzmi from '../assets/Kaifi Azmi.png';
import Kalidasa from '../assets/Kalidasa.png';
import KamalaDas from '../assets/Kamala Das.png';
import MahadeviVarma from '../assets/Mahadevi Varma.png';
import MayaAngelou from '../assets/Maya Angelou.png';
import MirTaqiMir from '../assets/Mir Taqi Mir.png';
import MirzaGhalib from '../assets/Mirza Ghalib.png';
import PabloNeruda from '../assets/pablo neruda.png';
import RabindranathTagore from '../assets/Rabindranath Tagore.png';
import RahatIndori from '../assets/Rahat Indori.png';
import RamdhariSinghDinkar from '../assets/Ramdhari Singh Dinkar.png';
import RobertFrost from '../assets/Robert Frost.png';
import Rumi from '../assets/Rumi.png';
import SarojiniNaidu from '../assets/Sarojni Naidu.png';
import SylviaPlath from '../assets/Slyvia Path.png';
import SuryakantTripathi from '../assets/Suryakant Tripathi.png';
import WilliamShakespeare from '../assets/William Shakespeare.png';
import WilliamWordsworth from '../assets/William Wordsworth.png';

const portraits = [
  { src: AhmadFaraz, name: 'Ahmad Faraz' },
  { src: AllamaIqbal, name: 'Allama Iqbal' },
  { src: AmritaPritam, name: 'Amrita Pritam' },
  { src: BashirBadr, name: 'Bashir Badr' },
  { src: EdgarAllanPoe, name: 'Edgar Allan Poe' },
  { src: EmilyDickinson, name: 'Emily Dickinson' },
  { src: FaizAhmedFaiz, name: 'Faiz Ahmed Faiz' },
  { src: Gulzar, name: 'Gulzar' },
  { src: HarivanshRaiBachchan, name: 'Harivansh Rai Bachchan' },
  { src: JaunElia, name: 'Jaun Elia' },
  { src: JohnKeats, name: 'John Keats' },
  { src: KabirDas, name: 'Kabir Das' },
  { src: KaifiAzmi, name: 'Kaifi Azmi' },
  { src: Kalidasa, name: 'Kalidasa' },
  { src: KamalaDas, name: 'Kamala Das' },
  { src: MahadeviVarma, name: 'Mahadevi Varma' },
  { src: MayaAngelou, name: 'Maya Angelou' },
  { src: MirTaqiMir, name: 'Mir Taqi Mir' },
  { src: MirzaGhalib, name: 'Mirza Ghalib' },
  { src: PabloNeruda, name: 'Pablo Neruda' },
  { src: RabindranathTagore, name: 'Rabindranath Tagore' },
  { src: RahatIndori, name: 'Rahat Indori' },
  { src: RamdhariSinghDinkar, name: 'Ramdhari Singh Dinkar' },
  { src: RobertFrost, name: 'Robert Frost' },
  { src: Rumi, name: 'Rumi' },
  { src: SarojiniNaidu, name: 'Sarojini Naidu' },
  { src: SylviaPlath, name: 'Sylvia Plath' },
  { src: SuryakantTripathi, name: 'Suryakant Tripathi' },
  { src: WilliamShakespeare, name: 'William Shakespeare' },
  { src: WilliamWordsworth, name: 'William Wordsworth' },
];

export function randomPortrait(previous) {
  const choices = portraits.filter(portrait => portrait !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}
