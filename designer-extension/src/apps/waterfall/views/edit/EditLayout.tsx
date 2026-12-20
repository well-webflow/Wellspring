import { Outlet } from 'react-router';
import Button from '../../../../components/UI/Button';
import faArrowsRotate from '../../../../icons/arrows-rotate.svg?icon';
import faFloppyDisk from '../../../../icons/floppy-disk.svg?icon';
import { useWaterfall } from '../../hooks/WaterfallContext';
import { Toolbar } from '../../../../components/UI/Toolbar';
import { Input } from '../../../../components/UI/Input';
import { ATTR_WATERFALL } from 'well-waterfall/attributes';
import BreakpointSelector from '../../components/BreakpointSelector';

export default function EditLayout() {
  const { loadWaterfall, loadedWaterfall, saveWaterfall, updateWaterfall } = useWaterfall();

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateWaterfall(ATTR_WATERFALL, e.target.value);
  };

  return (
    <div className="">
      <Toolbar>
        <Input
          type="text"
          value={loadedWaterfall?.name || ''}
          onChange={handleNameChange}
          placeholder="Waterfall Name"
          inputSize="base"
        />
        <BreakpointSelector />
        <div className="flex gap-2">
          <Button
            size="sm"
            icon={faArrowsRotate}
            onClick={loadWaterfall}
            color="secondary"
            tooltip="Reload settings from the canvas"
            tooltipAlign="end"
          />
          <Button
            size="sm"
            icon={faFloppyDisk}
            onClick={saveWaterfall}
            color="primary"
            tooltip="Save changes"
            tooltipAlign="end"
          />
        </div>
      </Toolbar>
      <div className="p-3">
        <Outlet />
      </div>
    </div>
  );
}
