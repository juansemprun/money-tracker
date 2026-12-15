import React from 'react'

import { makeStyles } from '@material-ui/core/styles'
import AppBar from '@material-ui/core/AppBar'
import Toolbar from '@material-ui/core/Toolbar'
import Typography from '@material-ui/core/Typography'
import InfoOutlinedIcon from '@material-ui/icons/InfoOutlined'

const useStyles = makeStyles(theme => ({
    banner: {
        top: 'auto',
        bottom: 0,
    },
    toolbar: {
        justifyContent: 'center',
        minHeight: 40,
    },
    text: {
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing(1),
        textAlign: 'center',
        padding: theme.spacing(0, 1),
    },
}))

// Persistent notice that this is a showcase demo: every change made in
// the app is lost on refresh because the data lives only in memory.
const DemoBanner = () => {
    const classes = useStyles()

    return (
        <AppBar position="fixed" color="secondary" className={classes.banner} elevation={4}>
            <Toolbar className={classes.toolbar} disableGutters>
                <Typography variant="body2" className={classes.text}>
                    <InfoOutlinedIcon fontSize="small" />
                    Demo app — all data is fictional and resets when you refresh the page.
                    Feel free to create, edit and delete anything.
                </Typography>
            </Toolbar>
        </AppBar>
    )
}

export default DemoBanner
