import { useReducer, useMemo } from "react";
import {
  AppStateContext,
  AppDispatchContext,
} from "./AppContext";

const initialState = {
  theme: localStorage.getItem("evidence-theme") || "light",
};

function appReducer(state, action) {
  switch (action.type) {
    case "TOGGLE_THEME": {
      const nextTheme =
        state.theme === "light" ? "dark" : "light";

      localStorage.setItem("evidence-theme", nextTheme);

      return {
        ...state,
        theme: nextTheme,
      };
    }

    case "SET_THEME": {
      localStorage.setItem("evidence-theme", action.payload);

      return {
        ...state,
        theme: action.payload,
      };
    }

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(
    appReducer,
    initialState
  );

  const stateValue = useMemo(
    () => state,
    [state]
  );

  return (
    <AppStateContext.Provider value={stateValue}>
      <AppDispatchContext.Provider value={dispatch}>
        <div className={`app-shell theme-${state.theme}`}>
          {children}
        </div>
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}