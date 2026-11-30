import { timeLabel, type deliveryProjection } from "../../shared/engine";
export function DeliveryEstimate({
  estimate,
}: {
  estimate: ReturnType<typeof deliveryProjection>;
}) {
  return (
    <div className="delivery-estimate" aria-label="Delivery timing">
      <div className="mission-eta">
        <span>
          {estimate.conditions.length
            ? "Conditional arrival"
            : "Projected arrival"}
        </span>
        <strong>
          {estimate.arrival === null
            ? "Awaiting clearance"
            : timeLabel(estimate.arrival) + " NST"}
        </strong>
      </div>
      <p className="small">
        Travel: {estimate.travelMinutes} min · Production wait:{" "}
        {estimate.productionWait === null
          ? "not ready before midnight"
          : estimate.productionWait + " min"}
        {estimate.crewWait > 0 && <> · Crew arrival: {estimate.crewWait} min</>}
        {estimate.checkpointWait > 0 && (
          <> · Finish occupied road: {estimate.checkpointWait} min</>
        )}
      </p>
      {estimate.departure !== null && (
        <p className="small muted">
          Earliest departure / continuation: {timeLabel(estimate.departure)}.{" "}
          {estimate.buffer === null
            ? ""
            : estimate.buffer >= 0
              ? estimate.buffer + " min before deadline."
              : Math.abs(estimate.buffer) + " min after deadline."}{" "}
          Dispatch and any approval remain your decision.
        </p>
      )}
      {[...estimate.blockers, ...estimate.conditions].map((reason) => (
        <p className="small" key={reason}>
          {reason}.
        </p>
      ))}
    </div>
  );
}
