import React from 'react'

const EmailTemplate = (text: string) => {
  return (
    <div className='w-screen h-screen flex flex-col items-center justify-center'>
        <h1 className='text-3xl font-bold'>
            Welcome to avaloncert,
        </h1>
        <p className='text-sm'>
            Click on the link below to verify your account:
        </p>
        <a href={text}>
            {text}
        </a>
    </div>
  )
}

export default EmailTemplate