import { memo } from "react";
import { useAppState, useAppDispatch } from "../context/AppContext";

function ThemeToggle() {
  const { theme } = useAppState();
  const dispatch = useAppDispatch();

  const handleToggle = () => {
    dispatch({ type: "TOGGLE_THEME" });
  };

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={handleToggle}
      aria-label="Toggle theme"
      title="Change theme"
    >
      <span>{theme === "light" ? "☾" : "☀"}</span>
      <span>
        {theme === "light" ? "Dark mode" : "Light mode"}
      </span>
    </button>
  );
}

export default memo(ThemeToggle);