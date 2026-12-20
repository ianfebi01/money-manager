export const metadata = {
  title : 'Offline | Money Manager',
}

export default function OfflinePage() {
  return (
    <html lang="en">
      <body>
        <main className="min-h-screen bg-dark text-white flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="text-xl">You are offline</h1>
          <p>Check your internet connection and try again.</p>
        </main>
      </body>
    </html>
  )
}
