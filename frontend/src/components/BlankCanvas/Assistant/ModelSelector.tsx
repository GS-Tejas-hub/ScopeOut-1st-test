import { Select, MenuItem, FormControl, SelectChangeEvent } from "@mui/material";
import { useUser } from "../../../context/UserContext";

const ModelSelector = () => {
  const { aiContext, setAiContext } = useUser();

  const handleChange = (event: SelectChangeEvent) => {
    const newValue = event.target.value;

    // Handle mode switching
    if (newValue === 'agentic' || newValue === 'ask') {
      setAiContext({
        ...aiContext,
        mode: newValue as 'ask' | 'agentic'
      });
    }
  };

  // Get the current mode for display
  const currentMode = aiContext.mode || 'ask';

  return (
    <FormControl
      sx={{
        height: "32px",
        "& .MuiOutlinedInput-notchedOutline": { border: "none" },
        "& .MuiSelect-select": {
          padding: "4px 32px 4px 8px",
          color: "black",
          display: "flex",
          alignItems: "center",
          height: "32px",
        },
        "& .MuiSelect-icon": { color: "black" },
      }}
    >
      <Select
        value={currentMode}
        onChange={handleChange}
        displayEmpty
        renderValue={(selected) => (selected ? selected : "Ask")}
        sx={{ height: "32px", minHeight: "32px", fontWeight: 530 }}
      >
        <MenuItem value="ask">Ask</MenuItem>
        <MenuItem value="agentic">Agentic</MenuItem>
      </Select>
    </FormControl>
  );
};

export default ModelSelector;
