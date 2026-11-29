import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import { Typography, Box, Container } from '@mui/material';


function Copyright() {
  return (
    <Typography className="copyright" variant="body1" color="text.secondary">
      Copyright © XanAndGer {new Date().getFullYear()}.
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
    <Box component="footer" className="footer">
      <Container className="footer-content">
        <SocialLinks />
        <Copyright />
      </Container>
    </Box>
  );
}
