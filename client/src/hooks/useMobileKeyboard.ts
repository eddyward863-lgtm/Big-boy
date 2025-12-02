import { useState, useEffect, useCallback, createContext, useContext } from "react";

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
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const visualViewport = window.visualViewport;
    if (!visualViewport) return;

    let lastHeight = visualViewport.height;
    const initialHeight = window.innerHeight;

    const handleResize = () => {
      const currentHeight = visualViewport.height;
      const heightDiff = initialHeight - currentHeight;
      const isOpen = heightDiff > 100 && inputFocused;

      setState({
        isKeyboardOpen: isOpen,
        keyboardHeight: isOpen ? heightDiff : 0,
        viewportHeight: currentHeight,
      });

      lastHeight = currentHeight;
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
  }, [inputFocused]);

  const handleSetInputFocused = useCallback((focused: boolean) => {
    setInputFocused(focused);
    if (!focused) {
      setState((prev) => ({
        ...prev,
        isKeyboardOpen: false,
        keyboardHeight: 0,
      }));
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
