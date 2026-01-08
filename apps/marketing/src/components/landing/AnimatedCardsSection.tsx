"use client";

import { Badge } from "@/components/ui/badge";
import { AnimatedCard, CardBody, CardTitle, CardDescription, CardVisual, Visual1 } from "@/components/ui/animated-card";
import { 
  AnimatedCard as AnimatedCardChart, 
  CardBody as CardBodyChart, 
  CardTitle as CardTitleChart, 
  CardDescription as CardDescriptionChart, 
  CardVisual as CardVisualChart, 
  Visual3 
} from "@/components/ui/animated-card-chart";
import { 
  AnimatedCard as AnimatedCardDiagram, 
  CardBody as CardBodyDiagram, 
  CardTitle as CardTitleDiagram, 
  CardDescription as CardDescriptionDiagram, 
  CardVisual as CardVisualDiagram, 
  Visual2 
} from "@/components/ui/animated-card-diagram";

function AnimatedCardsSection() {
  return (
    <div id="capabilities" className="w-full py-20 lg:py-40 bg-gray-50 dark:bg-gray-50">
      <div className="container mx-auto">
        <div className="flex gap-8 flex-col items-center">
          {/* Section Header */}
          <div className="text-center">
            <Badge variant="secondary">Platform Capabilities</Badge>
          </div>
          <div className="flex gap-4 flex-col text-center max-w-4xl">
            <h2 className="text-3xl md:text-5xl tracking-tighter font-normal">
              Knowledge Workers that deliver
              <span className="text-gray-600"> measurable results</span>
            </h2>
            <p className="text-lg max-w-3xl mx-auto leading-relaxed tracking-tight text-muted-foreground">
              Watch your AI workforce in action. From task management to performance analytics, 
              see how Cyrenza Knowledge Workers transform your business operations in real-time.
            </p>
          </div>

          {/* Animated Cards Grid */}
          <div className="flex gap-8 pt-16 flex-col lg:flex-row w-full justify-center items-center lg:items-start">
            {/* Task Management Card */}
            <div className="flex flex-col items-center">
              <AnimatedCard className="mb-4">
                <CardVisual>
                  <Visual1 
                    mainColor="#000000" 
                    secondaryColor="#6b7280" 
                    gridColor="#e5e7eb20" 
                  />
                </CardVisual>
                <CardBody>
                  <CardTitle id="card-title">Task Management</CardTitle>
                  <CardDescription id="card-description">
                    Real-time visualization of Knowledge Worker task completion rates and workflow efficiency across your organization.
                  </CardDescription>
                </CardBody>
              </AnimatedCard>
            </div>

            {/* AI Performance Card */}
            <div className="flex flex-col items-center">
              <AnimatedCardDiagram className="mb-4">
                <CardVisualDiagram>
                  <Visual2 
                    mainColor="#000000" 
                    secondaryColor="#6b7280" 
                    gridColor="#e5e7eb20" 
                  />
                </CardVisualDiagram>
                <CardBodyDiagram>
                  <CardTitleDiagram>AI Performance</CardTitleDiagram>
                  <CardDescriptionDiagram>
                    Monitor individual Knowledge Worker performance metrics and skill development across different business functions.
                  </CardDescriptionDiagram>
                </CardBodyDiagram>
              </AnimatedCardDiagram>
            </div>

            {/* Business Analytics Card */}
            <div className="flex flex-col items-center">
              <AnimatedCardChart className="mb-4">
                <CardVisualChart>
                  <Visual3 
                    mainColor="#000000" 
                    secondaryColor="#6b7280" 
                    gridColor="#e5e7eb20" 
                  />
                </CardVisualChart>
                <CardBodyChart>
                  <CardTitleChart>Business Analytics</CardTitleChart>
                  <CardDescriptionChart>
                    Track ROI, cost savings, and productivity improvements delivered by your AI workforce in real-time.
                  </CardDescriptionChart>
                </CardBodyChart>
              </AnimatedCardChart>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-16">
            <p className="text-sm text-gray-500 dark:text-gray-500 mb-6">
              Hover over each card to see the interactive animations in action
            </p>
            <div className="flex gap-4 justify-center">
              <button className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors">
                Explore Platform
              </button>
              <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors">
                View Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { AnimatedCardsSection };
