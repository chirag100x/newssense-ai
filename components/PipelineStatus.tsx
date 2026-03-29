import React from "react";

type Props = {
  stage: "idle" | "fetching" | "extracting" | "analyzing" | "ready";
};

export default function PipelineStatus({ stage }: Props) {
  if (stage === "idle") return null;

  const steps = ["fetching", "extracting", "analyzing", "ready"];
  const labels = ["Fetch", "Extract", "Analyze", "Ready"];

  const currentIndex = steps.indexOf(stage);

  return (
    <div className="flex items-center justify-center space-x-2 mt-6">
      {steps.map((step, index) => {
        const isCompleted = index < currentIndex || stage === "ready";
        const isActive = index === currentIndex && stage !== "ready";

        return (
          <React.Fragment key={step}>
            <div className="flex flex-col items-center min-w-[60px]">
              <div
                className={`w-4 h-4 rounded-full transition-all duration-300 ${isCompleted
                    ? "bg-green-500"
                    : isActive
                      ? "bg-blue-500 animate-pulse"
                      : "border-2 border-gray-600 bg-transparent"
                  }`}
              ></div>
              <span
                className={`mt-2 text-[10px] uppercase font-bold tracking-wider ${isCompleted
                    ? "text-green-500"
                    : isActive
                      ? "text-blue-500"
                      : "text-gray-500"
                  }`}
              >
                {labels[index]}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`h-[1px] w-8 mb-6 transition-colors duration-300 ${isCompleted ? "bg-green-500" : "bg-gray-700"
                  }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
