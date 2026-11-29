import React from 'react'

import ContactForm from '../components/ContactForm'

function ContactScreen() {
    return (
        <div className='w-full px-4 sm:px-8 lg:px-12 grid gap-8 py-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-12 lg:py-10'>
            <div className='lg:sticky lg:top-24'>
                <h1 className='text-center text-3xl font-bold tracking-tight lg:text-left lg:text-5xl'>Contact Me</h1>
                <p className='mt-2 text-center text-sm text-muted-foreground lg:mt-4 lg:text-left lg:text-[1.125rem] lg:leading-relaxed'>
                    Use the form to contact me via email and I will return your email in less than 12 hours, or you can contact me via my social media in the links at the top of the page.
                </p>
            </div>
            <ContactForm />
        </div>
    )
}

export default ContactScreen
