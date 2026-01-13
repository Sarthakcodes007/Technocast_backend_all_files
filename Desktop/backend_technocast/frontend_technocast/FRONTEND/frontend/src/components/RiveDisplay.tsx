import React from 'react';
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';

interface RiveDisplayProps {
  src: string;
  className?: string;
  autoplay?: boolean;
  stateMachine?: string;
}

const RiveDisplay: React.FC<RiveDisplayProps> = ({ src, className, autoplay = true, stateMachine }) => {
    const config: any = {
        src: src,
        autoplay: autoplay,
        layout: new Layout({
            fit: Fit.Contain,
            alignment: Alignment.Center,
        }),
    };

    if (stateMachine) {
        config.stateMachines = stateMachine;
    }

    const { RiveComponent } = useRive(config);
    
    return (
        <div className={className}>
            <RiveComponent />
        </div>
    );
};

export default RiveDisplay;
