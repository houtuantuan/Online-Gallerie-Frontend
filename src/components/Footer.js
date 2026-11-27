import React from 'react'

import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import { Typography, Box, Container } from '@mui/material';


function Copyright() {
  return (
    <Typography component="div" variant="body1" color="text.secondary">
      <></>
      <div className='copyright'>
      {'Copyright © '}
      
        XanAndGer
    {' '}
      {new Date().getFullYear()}
      {'.'}
      </div>
    </Typography>
  );
}

function SocialLinks() {
    return (
      <div className='sociallinks'>
      <a href="https://github.com" aria-label="GitHub"><GitHubIcon /></a>
      <a href="https://linkedin.com" aria-label="LinkedIn"><LinkedInIcon /></a>
      <a href='https://facebook.com' aria-label="Facebook"><FacebookIcon /></a>
      <a href='https://instagram.com' aria-label="Instagram"><InstagramIcon /></a>
      </div>
    );
}

export default function StickyFooter() {
  return (
    <Container component='footer' className='footer'>
          <Box>
          <SocialLinks />
          </Box>
          <Box>
          <Copyright />
          </Box>
         
     </Container>
    );
  }
  