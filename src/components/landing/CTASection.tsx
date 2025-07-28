import { MoveRight, PhoneCall } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function CTASection() {
  return (
    <div className="w-full py-20 lg:py-40 bg-white dark:bg-black">
      <div className="container mx-auto">
        <div className="flex flex-col text-center bg-muted rounded-md p-4 lg:p-14 gap-8 items-center">
          <div>
            <Badge>Get started</Badge>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-3xl md:text-5xl tracking-tighter max-w-xl font-regular">
              Ready to build your AI workforce?
            </h3>
            <p className="text-lg leading-relaxed tracking-tight text-muted-foreground max-w-xl">
              Join thousands of businesses already using Cyrenza AI employees to scale their operations, 
              reduce costs, and deliver exceptional results. Start your free trial today and see the difference 
              intelligent automation can make.
            </p>
          </div>
          <div className="flex flex-row gap-4">
            <Link to="/demo">
              <Button className="gap-4" variant="outline">
                Schedule a Demo <PhoneCall className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/talk-to-sales">
              <Button className="gap-4" variant="outline">
                Talk to Sales <MoveRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button className="gap-4">
              Start Free Trial <MoveRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { CTASection };
