import faSquarePlus from '../../../icons/square-plus.svg?icon';
import ManipulationScreen from '../components/modules/ManipulationScreen';
import { WaterfallCategory } from '../waterfall';

export default function manipulationCategory() {
  const config: WaterfallCategory = {
    name: 'Manipulation',
    id: 'manipulation',
    summary: 'Add, remove, insert slides at runtime',
    description: 'Add, remove, insert slides at runtime',
    icon: faSquarePlus,
    component: ManipulationScreen,
  };

  return config;
}
