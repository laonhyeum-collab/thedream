import { DropShow as _, setPartyView } from '../../random-race/js/drop-ui.js';
import { SoloView } from './view.js';
import './items.js';
setPartyView(() => new SoloView(document.querySelector('#dropCv'), document.querySelector('#world3d')));
await import('../../random-race/js/app.js');
void _;
