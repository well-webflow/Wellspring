import faBarsProgress from '../../../../icons/bars-progress.svg?icon';
import faGripLines from '../../../../icons/grip-lines.svg?icon';
import faSquare from '../../../../icons/square.svg?icon';
import {
  convertElementToScrollbarContainer,
  convertElementToScrollbarDrag,
  createScrollbar,
} from '../../lib/waterfallElements';
import SelectedElement from '../../../../components/SelectedElement';
import Card from '../../../../components/UI/Card';
import { Heading } from '../../../../components/Typography';
import { Icon } from '../../../../components/UI/Icon';

export default function ScrollbarScreen() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Heading level={5} className="mb-3">
          Create
        </Heading>
        <Card onClick={createScrollbar} className="flex flex-col text-center">
          <Icon icon={faBarsProgress} className="mb-2 text-primary" size="1x" />
          Scrollbar
        </Card>
      </div>

      {/* Convert Section */}
      <div>
        <div className="flex flex-row justify-between items-center mb-3">
          <Heading level={5}>Convert Selected Element</Heading>
          <SelectedElement />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Card onClick={convertElementToScrollbarContainer} className="flex flex-col text-center">
            <Icon icon={faSquare} className="mb-2 text-primary" size="1x" />
            Scrollbar Container
          </Card>
          <Card onClick={convertElementToScrollbarDrag} className="flex flex-col text-center">
            <Icon icon={faGripLines} className="mb-2 text-primary" size="1x" />
            Scrollbar Drag
          </Card>
        </div>
      </div>
    </div>
  );
}
