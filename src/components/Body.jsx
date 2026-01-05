import React, {useState, useEffect } from 'react'
import MetaballUi from './MetaballUi'

const Body = () => {
    const [height, setHeight] = useState(300)
    useEffect(() => {
        const bullshitHeight = 100
        setHeight(window.innerHeight - bullshitHeight)
    }, [])

    
    return (
        <div className="container mx-auto pb-6" style={{ height }}>
            <div className="border b-1 border-x-0 md:border-x-1 border-black h-[100%] w-full">
                <MetaballUi /> 
            </div>
        </div>
    );
}

export default Body;