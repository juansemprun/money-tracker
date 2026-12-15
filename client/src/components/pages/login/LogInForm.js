import React, { useState } from 'react'

import { useStyles } from './styles/loginForm.styles'
import { Grid, Button, Typography } from '@material-ui/core'

import authServices from '../../../services/auth.service'

// Demo access panel: no credentials, a single button into the dashboard.
// Every visitor explores the same seeded, non-persistent dataset.
const DemoAccess = props => {
  const classes = useStyles()
  const [accessing, setAccessing] = useState(false)

  const onAccessDemo = () => {
    setAccessing(true)
    const authService = new authServices()
    authService
      .demoLogin()
      .then(response => {
        props.saveUser(response.data)
        props.history.push('/dashboard')
      })
      .catch(() => setAccessing(false))
  }

  return (
    <Grid container spacing={3} justify="center">
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          This is a demonstration app
        </Typography>
        <Typography variant="body1" color="textSecondary" paragraph>
          Everything you see is seeded sample data that lives only in your browser:
          accounts, categories and six months of transactions.
          You can create, edit and delete freely — when you refresh the page,
          everything goes back to the original sample data.
        </Typography>
        <Typography variant="body2" color="textSecondary" style={{ padding: 12, marginBottom: 16 }}>
            No account or password is needed. Nothing you do here is saved or shared.
        </Typography>
      </Grid>
      <Grid item xs={12}>
        <Button
          color="primary"
          variant="contained"
          size="large"
          fullWidth
          className={classes.submit}
          onClick={onAccessDemo}
          disabled={accessing}
        >
          {accessing ? 'Preparing demo data…' : 'Access demo'}
        </Button>
      </Grid>
    </Grid>
  )
}

export default DemoAccess
