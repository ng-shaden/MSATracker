import {useState} from "react";
import {Box, IconButton, MenuItem, Select, type SelectChangeEvent} from "@mui/material";
import FormatListBulletedOutlinedIcon from "@mui/icons-material/FormatListBulletedOutlined";

interface SeasonPickerProps {
    seasons: {season_number: number}[];
    value: number | "";
    onChange: (event: SelectChangeEvent<number | "">) => void;
}

export function SeasonPicker({seasons, value, onChange}: SeasonPickerProps) {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <Box sx={{display: "flex", alignItems: "center", gap: 0.5}}>
            <IconButton
                size="small"
                aria-label="Open season list"
                onClick={() => setMenuOpen(true)}
                sx={{color: "inherit"}}
            >
                <FormatListBulletedOutlinedIcon fontSize="small"/>
            </IconButton>

            <Select
                variant="standard"
                disableUnderline
                open={menuOpen}
                onOpen={() => setMenuOpen(true)}
                onClose={() => setMenuOpen(false)}
                value={value}
                onChange={onChange}
                inputProps={{"aria-label": "Select season"}}
                sx={{
                    fontSize: "1rem",
                    "& .MuiSelect-select": {py: 0.5, pr: "24px !important"},
                    "& .MuiSelect-select:focus": {bgcolor: "transparent"},
                }}
                MenuProps={{
                    slotProps: {
                        paper: {
                            elevation: 3,
                            sx: {
                                mt: 0.5,
                                borderRadius: 2,
                                border: 1,
                                borderColor: "divider",
                                minWidth: 180,
                            },
                        },
                        list: {sx: {p: 0.5}},
                    },
                }}
            >
                {seasons.map((s) => (
                    <MenuItem
                        key={s.season_number}
                        value={s.season_number}
                        sx={{
                            borderRadius: 1.5,
                            "&.Mui-selected": {
                                bgcolor: "secondary.dark", // swap for your dark red
                                color: "primary.main",
                            },
                            "&.Mui-selected:hover": {
                                bgcolor: "secondary.dark",
                            },
                        }}
                    >
                        {s.season_number === 0 ? "Specials" : `Season ${s.season_number}`}
                    </MenuItem>
                ))}
            </Select>
        </Box>
    )
}