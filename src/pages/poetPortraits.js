import AhmadFaraz from '../assets/portraits/Ahmad Faraz.webp';
import AllamaIqbal from '../assets/portraits/Allma Iqbal.webp';
import AmritaPritam from '../assets/portraits/Amrita Pritam.webp';
import BashirBadr from '../assets/portraits/Bashir Badr.webp';
import EdgarAllanPoe from '../assets/portraits/Edgar Allan Poe.webp';
import EmilyDickinson from '../assets/portraits/Emily Dickinson.webp';
import FaizAhmedFaiz from '../assets/portraits/Faiz Ahmed Faiz.webp';
import Gulzar from '../assets/portraits/gulzar.webp';
import HarivanshRaiBachchan from '../assets/portraits/Harivansh Rai Bachan.webp';
import JaunElia from '../assets/portraits/Jaun Elia.webp';
import JohnKeats from '../assets/portraits/John Keats.webp';
import KabirDas from '../assets/portraits/Kabir Das.webp';
import KaifiAzmi from '../assets/portraits/Kaifi Azmi.webp';
import Kalidasa from '../assets/portraits/Kalidasa.webp';
import KamalaDas from '../assets/portraits/Kamala Das.webp';
import MahadeviVarma from '../assets/portraits/Mahadevi Varma.webp';
import MayaAngelou from '../assets/portraits/Maya Angelou.webp';
import MirTaqiMir from '../assets/portraits/Mir Taqi Mir.webp';
import MirzaGhalib from '../assets/portraits/Mirza Ghalib.webp';
import PabloNeruda from '../assets/portraits/pablo neruda.webp';
import RabindranathTagore from '../assets/portraits/Rabindranath Tagore.webp';
import RahatIndori from '../assets/portraits/Rahat Indori.webp';
import RamdhariSinghDinkar from '../assets/portraits/Ramdhari Singh Dinkar.webp';
import RobertFrost from '../assets/portraits/Robert Frost.webp';
import Rumi from '../assets/portraits/Rumi.webp';
import SarojiniNaidu from '../assets/portraits/Sarojni Naidu.webp';
import SylviaPlath from '../assets/portraits/Slyvia Path.webp';
import SuryakantTripathi from '../assets/portraits/Suryakant Tripathi.webp';
import WilliamShakespeare from '../assets/portraits/William Shakespeare.webp';
import WilliamWordsworth from '../assets/portraits/William Wordsworth.webp';

const portraits = [
  { src: AhmadFaraz, name: 'Ahmad Faraz' },
  { src: AllamaIqbal, name: 'Allama Iqbal' },
  { src: AmritaPritam, name: 'Amrita Pritam' },
  { src: BashirBadr, name: 'Bashir Badr' },
  { src: EdgarAllanPoe, name: 'Edgar Allan Poe' },
  { src: EmilyDickinson, position: '20% center', name: 'Emily Dickinson' },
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
