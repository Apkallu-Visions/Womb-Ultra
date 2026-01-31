import { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import type { Identifier, XYCoord } from 'dnd-core';

interface DraggableBubbleProps {
  id: string;
  index: number;
  moveBubble: (dragIndex: number, hoverIndex: number) => void;
  canDrag: boolean;
  label: string;
  amount: number;
  percent: number | null;
  color: string;
  textColor: string;
}

interface DragItem {
  index: number;
  id: string;
  type: string;
}

export function DraggableBubble({
  id,
  index,
  moveBubble,
  canDrag,
  label,
  amount,
  percent,
  color,
  textColor
}: DraggableBubbleProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [{ handlerId }, drop] = useDrop<DragItem, void, { handlerId: Identifier | null }>({
    accept: 'bubble',
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item: DragItem, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }

      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }

      moveBubble(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: 'bubble',
    item: () => {
      return { id, index };
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
    canDrag: canDrag,
  });

  const opacity = isDragging ? 0.4 : 1;
  
  if (canDrag) {
    drag(drop(ref));
  } else {
    drop(ref);
  }

  return (
    <div
      ref={ref}
      data-handler-id={handlerId}
      className={`p-4 rounded-xl shadow-lg transition-all ${canDrag ? 'cursor-move hover:shadow-2xl hover:scale-105' : ''}`}
      style={{ backgroundColor: color, opacity }}
    >
      <div className="text-center">
        <div className="text-sm font-medium mb-1" style={{ color: textColor }}>
          {label}
        </div>
        {percent !== null && (
          <div className="text-2xl font-bold mb-1" style={{ color: textColor }}>
            {percent.toFixed(1)}%
          </div>
        )}
        <div className={`font-bold ${percent !== null ? 'text-lg' : 'text-2xl'}`} style={{ color: textColor }}>
          €{amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </div>
    </div>
  );
}