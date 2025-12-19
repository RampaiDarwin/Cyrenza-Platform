import React from 'react';
import { useWorkspace } from '@/store/workspace';
import { cn } from '@/lib/utils';

const styles = {
  switch: `relative block cursor-pointer h-8 w-[52px]
    [--c-active:#000000]
    [--c-active-dark:#FFFFFF]
    [--c-active-inner:#FFFFFF]
    [--c-default:#D2D6E9]
    [--c-default-dark:#C7CBDF]
    [transform:translateZ(0)]
    [-webkit-transform:translateZ(0)]
    [backface-visibility:hidden]
    [-webkit-backface-visibility:hidden]
    [perspective:1000]
    [-webkit-perspective:1000]`,
  input: `h-full w-full cursor-pointer appearance-none rounded-full
    bg-[--c-default] outline-none transition-colors duration-500
    hover:bg-[--c-default-dark]
    [transform:translate3d(0,0,0)]
    [-webkit-transform:translate3d(0,0,0)]
    data-[checked=true]:bg-[--c-active]
    dark:data-[checked=true]:bg-[--c-active-dark]`,
  svg: `pointer-events-none absolute inset-0 fill-white dark:fill-black
    [transform:translate3d(0,0,0)]
    [-webkit-transform:translate3d(0,0,0)]`,
  circle: `transform-gpu transition-transform duration-500
    [transform:translate3d(0,0,0)]
    [-webkit-transform:translate3d(0,0,0)]
    [backface-visibility:hidden]
    [-webkit-backface-visibility:hidden]`,
};

export const ViewModeToggle: React.FC = () => {
  const { workspaceViewMode, setWorkspaceViewMode } = useWorkspace();
  
  const isMyWorkMode = workspaceViewMode === 'my-work';

  const handleChange = (checked: boolean) => {
    setWorkspaceViewMode(checked ? 'my-work' : 'all');
  };

  return (
    <div className="inline-flex items-center gap-2.5">
      {/* Workspace Label */}
      <span 
        className={`text-xs font-medium transition-colors cursor-pointer select-none ${
          !isMyWorkMode 
            ? 'text-black dark:text-white' 
            : 'text-gray-500 dark:text-gray-400'
        }`}
        onClick={() => setWorkspaceViewMode('all')}
      >
        Workspace
      </span>
      
      {/* Liquid Toggle Switch */}
      <label className={cn(styles.switch)}>
        <input
          type="checkbox"
          checked={isMyWorkMode}
          onChange={(e) => handleChange(e.target.checked)}
          data-checked={isMyWorkMode}
          className={styles.input}
        />
        <svg
          viewBox="0 0 52 32"
          filter="url(#goo)"
          className={styles.svg}
        >
          <circle
            className={styles.circle}
            cx="16"
            cy="16"
            r="10"
            style={{
              transformOrigin: '16px 16px',
              transform: `translateX(${isMyWorkMode ? '12px' : '0px'}) scale(${isMyWorkMode ? '0' : '1'})`,
            }}
          />
          <circle
            className={styles.circle}
            cx="36"
            cy="16"
            r="10"
            style={{
              transformOrigin: '36px 16px',
              transform: `translateX(${isMyWorkMode ? '0px' : '-12px'}) scale(${isMyWorkMode ? '1' : '0'})`,
            }}
          />
        </svg>
      </label>
      
      {/* My Work Label */}
      <span 
        className={`text-xs font-medium transition-colors cursor-pointer select-none ${
          isMyWorkMode 
            ? 'text-black dark:text-white' 
            : 'text-gray-500 dark:text-gray-400'
        }`}
        onClick={() => setWorkspaceViewMode('my-work')}
      >
        My Work
      </span>
      
      {/* SVG Filter - must be rendered once */}
      <svg className="fixed w-0 h-0">
        <defs>
          <filter id="goo">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="2"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
              result="goo"
            />
            <feComposite
              in="SourceGraphic"
              in2="goo"
              operator="atop"
            />
          </filter>
        </defs>
      </svg>
    </div>
  );
};
