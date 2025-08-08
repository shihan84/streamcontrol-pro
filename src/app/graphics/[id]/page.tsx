import { notFound } from 'next/navigation'
import { db } from '@/lib/db'

interface GraphicPageProps {
  params: {
    id: string
  }
}

export default async function GraphicPage({ params }: GraphicPageProps) {
  const { id } = params

  try {
    const graphic = await db.graphic.findUnique({
      where: { id }
    })

    if (!graphic) {
      notFound()
    }

    let content
    try {
      content = JSON.parse(graphic.content)
    } catch (error) {
      content = {
        text: 'Sample Text',
        fontSize: 24,
        color: '#ffffff',
        backgroundColor: '#000000',
        position: { x: 50, y: 50 },
        size: { width: 400, height: 100 }
      }
    }

    // Render different graphic types
    const renderGraphic = () => {
      switch (graphic.type) {
        case 'LOWER_THIRD':
          return (
            <div className="absolute bottom-0 left-0 right-0 p-6" style={{ backgroundColor: content.backgroundColor }}>
              <div className="text-white" style={{ color: content.color, fontSize: `${content.fontSize}px` }}>
                {content.text}
              </div>
            </div>
          )

        case 'TICKER':
          return (
            <div className="absolute bottom-0 left-0 right-0 p-4 overflow-hidden" style={{ backgroundColor: content.backgroundColor }}>
              <div className="animate-marquee whitespace-nowrap" style={{ color: content.color, fontSize: `${content.fontSize}px` }}>
                {content.text} • {content.text} • {content.text} • {content.text} • {content.text}
              </div>
            </div>
          )

        case 'SCOREBOARD':
          return (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 p-8 rounded-lg text-center" style={{ backgroundColor: content.backgroundColor }}>
              <div className="text-white mb-4" style={{ color: content.color, fontSize: `${content.fontSize * 1.5}px` }}>
                SCOREBOARD
              </div>
              <div className="flex justify-center space-x-8">
                <div className="text-center">
                  <div className="text-white" style={{ color: content.color, fontSize: `${content.fontSize}px` }}>TEAM A</div>
                  <div className="text-white font-bold" style={{ color: content.color, fontSize: `${content.fontSize * 2}px` }}>0</div>
                </div>
                <div className="text-white" style={{ color: content.color, fontSize: `${content.fontSize * 1.5}px` }}>VS</div>
                <div className="text-center">
                  <div className="text-white" style={{ color: content.color, fontSize: `${content.fontSize}px` }}>TEAM B</div>
                  <div className="text-white font-bold" style={{ color: content.color, fontSize: `${content.fontSize * 2}px` }}>0</div>
                </div>
              </div>
            </div>
          )

        case 'ALERT':
          return (
            <div className="absolute inset-0 flex items-center justify-center p-8" style={{ backgroundColor: content.backgroundColor }}>
              <div className="text-center text-white" style={{ color: content.color, fontSize: `${content.fontSize * 2}px` }}>
                {content.text}
              </div>
            </div>
          )

        case 'OVERLAY':
          return (
            <div className="absolute top-4 right-4 p-2 rounded" style={{ backgroundColor: content.backgroundColor }}>
              <div className="text-white" style={{ color: content.color, fontSize: `${content.fontSize}px` }}>
                {content.text}
              </div>
            </div>
          )

        case 'TEMPLATE':
          return (
            <div className="absolute inset-0 flex items-center justify-center p-8" style={{ backgroundColor: content.backgroundColor }}>
              <div className="text-center text-white" style={{ color: content.color, fontSize: `${content.fontSize}px` }}>
                {content.text}
              </div>
            </div>
          )

        default:
          return (
            <div className="absolute inset-0 flex items-center justify-center p-8" style={{ backgroundColor: content.backgroundColor }}>
              <div className="text-center text-white" style={{ color: content.color, fontSize: `${content.fontSize}px` }}>
                {content.text}
              </div>
            </div>
          )
      }
    }

    return (
      <html>
        <head>
          <title>{graphic.name} - StreamControl Pro</title>
          <style>{`
            body {
              margin: 0;
              padding: 0;
              overflow: hidden;
              background: transparent;
              font-family: Arial, sans-serif;
            }
            
            .animate-marquee {
              display: inline-block;
              animation: marquee 20s linear infinite;
            }
            
            @keyframes marquee {
              0% { transform: translateX(100%); }
              100% { transform: translateX(-100%); }
            }
          `}</style>
        </head>
        <body>
          {renderGraphic()}
        </body>
      </html>
    )
  } catch (error) {
    notFound()
  }
}