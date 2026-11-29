/* eslint-disable no-template-curly-in-string */
import React from "react";
import {
  Avatar,
  Typography,
  Container,
  Grid,
  Button,
} from "@mui/material";
import { Link } from "react-router-dom";
import { LOCAL_STORAGE_YEAR_RANGE_KEY, YEAR_RANGES } from "../utils/constants";
import ImageList from "@mui/material/ImageList";
import ImageListItem from "@mui/material/ImageListItem";
import Box from "@mui/material/Box";
import SemanticSearch from "./SemanticSearch";

export default function HomePage() {
  const imageData = [
    {
      title: "Flower Garden and Bungalow",
      url: "https://images.metmuseum.org/CRDImages/ad/original/DP-21451-001.jpg",
    },
    {
      title: "Women Picking Olives",
      url: "https://images.metmuseum.org/CRDImages/ep/original/DP-17161-001.jpg",
    },
    {
      title: "Roses",
      url: "https://images.metmuseum.org/CRDImages/ep/original/DP346475.jpg",
    },
    {
      title: "Study in Black and Green (Oil Sketch)",
      url: "https://images.metmuseum.org/CRDImages/ad/original/DP105798.jpg",
    },
  ];

  const handleClick = (index) => {
    localStorage.setItem(LOCAL_STORAGE_YEAR_RANGE_KEY, index);
  };
  return (
    <>
      <Container sx={{ mt: { xs: 4, md: 6 } }}>
        <Grid container justifyContent="center">
          <Grid item xs={12} md={10}>
            <SemanticSearch onHomePage />
          </Grid>
        </Grid>
      </Container>
      <Container>
        <Grid
          container
          mt={10}
          // ColumnSpace={{ xs: 2, md: 3, lg: 5 }}
          sx={{ display: "flex", justifyContent: "center" }}
        >
          <Grid item xs={12} md={5}>
            <Typography component="p" variant="h6">
              Today's Color
            </Typography>
            <Typography component="h2" variant="h4">
              Get Inspiration by Green
            </Typography>
            <Typography>
              Green is a color that is associated with nature, growth, and
              renewal. It is often considered a calming and soothing color that
              promotes relaxation and harmony.
            </Typography>
            <Button
              component={Link}
              to="gallery/todayColor"
              variant="contained"
              disableElevation
              sx={{ mt: 1, fontWeight: "bold" }}
            >
              Learn More
            </Button>
          </Grid>
          <Grid item xs={12} md={5}>
            <ImageList variant="masonry" cols={3} gap={8}>
              {imageData.map((item) => (
                <ImageListItem key={item.url}>
                  <img src={item.url} alt={item.title} loading="lazy" />
                </ImageListItem>
              ))}
            </ImageList>
          </Grid>
        </Grid>
      </Container>
      <Container component="section" aria-labelledby="timeline-heading" sx={{ mt: { xs: 6, md: 10 } }}>
        <Grid container justifyContent="center">
          <Grid item xs={12} md={10}>
            <Typography
              id="timeline-heading"
              component="h2"
              variant="h4"
              sx={{ mb: { xs: 3, md: 4 } }}
            >
              Explore Color in Timeline
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, minmax(0, 1fr))",
                  sm: "repeat(5, minmax(0, 1fr))",
                },
                justifyItems: "center",
                gap: { xs: 2, md: 3 },
              }}
            >
              {YEAR_RANGES.map((period, index) => (
                <Box
                  key={period.beginYear}
                  component={Link}
                  to="/gallery"
                  onClick={() => handleClick(index)}
                  sx={{
                    color: "text.primary",
                    textAlign: "center",
                    textDecoration: "none",
                    borderRadius: 1,
                    "&:hover": { textDecoration: "underline" },
                    "&:focus-visible": {
                      outline: "2px solid currentColor",
                      outlineOffset: 4,
                    },
                  }}
                >
                  <Avatar
                    src={period.imageUrl}
                    sx={{
                      width: { xs: 84, md: 100 },
                      height: { xs: 84, md: 100 },
                      margin: "0 auto 0.75rem",
                      border: "4px solid #687653",
                      boxShadow: 5,
                    }}
                  />
                  <Typography>{period.period}</Typography>
                </Box>
              ))}
            </Box>
          </Grid>
        </Grid>
      </Container>
      {/* <Box>
        <Container maxWidth='sm'>
          <Typography variant='body2'>
            <a href='/public/dsgvo.html'>Datenschutzbestimmungen</a>
          </Typography>
          <Copyright />
          <a href='/public/imprint.html'>Impressum</a>
        </Container>
      </Box> */}
    </>
  );
}
