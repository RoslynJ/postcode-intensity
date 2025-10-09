import React, { useState } from "react";
import {
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Box,
} from "@mui/material";

function App() {
  const [postcode, setPostcode] = useState("");
  const [lowestIntensity, setLowestIntensity] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLowestIntensity(null);

    if (!postcode || postcode.length < 3) {
      setError("Please enter at least 3 characters of a postcode.");
      return;
    }

    setLoading(true);
    try {
      const from = new Date().toISOString().slice(0, 16) + "Z";
      const url = `https://api.carbonintensity.org.uk/regional/intensity/${from}/fw48h/postcode/${postcode}`;

      const response = await fetch(url, {
        headers: { Accept: "application/json" },
      });

      if (!response.ok) throw new Error("Network error");
      const json = await response.json();

      const regionData = json?.data?.data;
      if (!regionData || !Array.isArray(regionData) || regionData.length === 0) {
        throw new Error("No data found for that postcode");
      }

      const lowest = regionData.reduce((min, item) =>
        item.intensity.forecast < min.intensity.forecast ? item : min
      );

      setLowestIntensity({
        from: lowest.from,
        to: lowest.to,
        forecast: lowest.intensity.forecast,
        index: lowest.intensity.index,
        generationmix: lowest.generationmix,
        region: json.data.shortname,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short",
    });
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        px: 2,
      }}
    >
      {/* Sticky top container */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          width: "100%",
          backgroundColor: "#ffffff",
          py: 3,
          px: 2,
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        }}
      >
        {/* Inner centered box */}
        <Box sx={{ maxWidth: 600, width: "100%", mx: "auto" }}>
          <Typography
            variant="h4"
            align="center"
            gutterBottom
            sx={{ fontWeight: "bold", color: "#1565c0" }}
          >
            UK Carbon Intensity by Postcode
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={2} justifyContent="center" alignItems="center">
              <Grid item xs={8}>
                <TextField
                  label="Enter area code (e.g. TW6)"
                  fullWidth
                  variant="outlined"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                />
              </Grid>
              <Grid item xs={4} textAlign="center">
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  sx={{ height: "56px", px: 4 }}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : "Check"}
                </Button>
              </Grid>
            </Grid>
          </Box>

          {error && (
            <Typography color="error" align="center" sx={{ mt: 2 }}>
              {error}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Result box */}
      {lowestIntensity && (
        <Box
          sx={{
            mt: 4,
            display: "flex",
            justifyContent: "center",
            width: "100%",
          }}
        >
          <Paper
            elevation={4}
            sx={{
              maxWidth: 600,
              width: "100%",
              p: 3,
              borderRadius: 3,
              backgroundColor: "#f5f9ff",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              mx: "auto", // ensures horizontal centering
            }}
          >
            <Typography
              variant="h5"
              gutterBottom
              align="center"
              sx={{ color: "#0d47a1", fontWeight: 600 }}
            >
              Next Lowest Intensity
            </Typography>

            <Typography variant="subtitle1" align="center" gutterBottom>
              Region: <strong>{lowestIntensity.region}</strong>
            </Typography>

            <Box
              sx={{
                mt: 1,
                mb: 2,
                p: 1,
                backgroundColor: "#e1f5fe",
                borderRadius: 2,
                textAlign: "center",
                fontWeight: "bold",
                fontSize: "1.2rem",
                color: "#0277bd",
              }}
            >
              {formatTime(lowestIntensity.from)} – {formatTime(lowestIntensity.to)}
            </Box>

            <Typography
              variant="body1"
              align="center"
              sx={{ color: "#2e7d32", fontWeight: 500 }}
            >
              Forecast: {lowestIntensity.forecast} gCO₂/kWh ({lowestIntensity.index})
            </Typography>

            <Box sx={{ mt: 3 }}>
              <Typography
                variant="h6"
                sx={{ borderBottom: "2px solid #1976d2", mb: 1, pb: 0.5 }}
              >
                Generation Mix
              </Typography>
              <Grid container spacing={1}>
                {lowestIntensity.generationmix.map((g) => (
                  <Grid item xs={6} key={g.fuel}>
                    <Typography variant="body2">
                      {g.fuel.charAt(0).toUpperCase() + g.fuel.slice(1)}: {g.perc}%
                    </Typography>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Paper>
        </Box>
      )}
    </Box>
  );
}

export default App;

