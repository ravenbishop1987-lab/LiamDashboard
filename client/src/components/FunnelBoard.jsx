import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import FunnelStep from './FunnelStep';

function Arrow() {
  return (
    <div className="flex-shrink-0 flex items-center justify-center px-3 mt-[-24px]">
      <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </div>
  );
}

export default function FunnelBoard({ steps, onReorder, onEditLinks, onUpdateUrl }) {
  const handleDragEnd = (result) => {
    if (!result.destination) return;
    if (result.destination.index === result.source.index) return;

    const reordered = Array.from(steps);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);

    onReorder(
      reordered.map((s, i) => ({ ...s, order: i + 1 }))
    );
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="funnel-steps" direction="horizontal">
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="flex items-stretch min-w-max"
          >
            {steps.map((step, index) => (
              <div key={step._id} className="flex items-center">
                <Draggable draggableId={String(step._id)} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                    >
                      <FunnelStep
                        step={step}
                        onEditLinks={onEditLinks}
                        onUpdateUrl={onUpdateUrl}
                        isDragging={snapshot.isDragging}
                      />
                    </div>
                  )}
                </Draggable>
                {index < steps.length - 1 && <Arrow />}
              </div>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
