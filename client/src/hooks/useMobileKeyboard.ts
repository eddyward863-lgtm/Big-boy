import { useState, useEffect, useCallback, useRef, createContext, useContext } from "react";

interface MobileKeyboardState {
  isKeyboardOpen: boolean;
  keyboardHeight: number;
  viewportHeight: number;
}

interface MobileKeyboardContextValue extends MobileKeyboardState {
  setInputFocused: (focused: boolean) => void;
}

const defaultState: MobileKeyboardState = {
  isKeyboardOpen: false,
  keyboardHeight: 0,
  viewportHeight: typeof window !== "undefined" ? window.innerHeight : 0,
};

export const MobileKeyboardContext = createContext<MobileKeyboardContextValue>({
  ...defaultState,
  setInputFocused: () => {},
});

export function useMobileKeyboardProvider(): MobileKeyboardContextValue {
  const [state, setState] = useState<MobileKeyboardState>(defaultState);
  const inputFocusedRef = useRef(false);
  const initialHeightRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const visualViewport = window.visualViewport;
    if (!visualViewport) return;

    if (initialHeightRef.current === null) {
      initialHeightRef.current = window.innerHeight;
    }

    const handleResize = () => {
      const currentHeight = visualViewport.height;
      const initialHeight = initialHeightRef.current || window.innerHeight;
      const heightDiff = initialHeight - currentHeight;
      const isOpen = heightDiff > 100 && inputFocusedRef.current;

      setState((prev) => {
        if (prev.isKeyboardOpen === isOpen && 
            prev.keyboardHeight === (isOpen ? heightDiff : 0) &&
            prev.viewportHeight === currentHeight) {
          return prev;
        }
        return {
          isKeyboardOpen: isOpen,
          keyboardHeight: isOpen ? heightDiff : 0,
          viewportHeight: currentHeight,
        };
      });
    };

    const handleScroll = () => {
      document.documentElement.style.setProperty(
        "--viewport-offset",
        `${visualViewport.offsetTop}px`
      );
    };

    visualViewport.addEventListener("resize", handleResize);
    visualViewport.addEventListener("scroll", handleScroll);

    handleResize();

    return () => {
      visualViewport.removeEventListener("resize", handleResize);
      visualViewport.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleSetInputFocused = useCallback((focused: boolean) => {
    inputFocusedRef.current = focused;
    
    if (!focused) {
      setState((prev) => {
        if (!prev.isKeyboardOpen && prev.keyboardHeight === 0) {
          return prev;
        }
        return {
          ...prev,
          isKeyboardOpen: false,
          keyboardHeight: 0,
        };
      });
    }
  }, []);

  return {
    ...state,
    setInputFocused: handleSetInputFocused,
  };
}

export function useMobileKeyboard(): MobileKeyboardContextValue {
  return useContext(MobileKeyboardContext);
}
