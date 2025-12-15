import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
//import viteLogo from '/vite.svg'
import './App.css'
import * as WorkspaceAPI from 'trimble-connect-workspace-api'
import SectionPlanesCreator from './components/SectionPlanesCreator'
import MarkupAnnotations from './components/MarkupAnnotations'
import ElementSearch from './components/ElementSearch'

function App() {
  const [count, setCount] = useState(0)
  const [tcApi, setTcApi] = useState<WorkspaceAPI.WorkspaceAPI>()

  useEffect(() => {
    async function connectWithTcAPI() {
        const api = await WorkspaceAPI.connect(window.parent, (_event:any, _data: any) => {
        
        });

        setTcApi(api);
    }
    connectWithTcAPI();
  },[]);


        

  function increaseCounter():void {
    setCount((count) => count + 1)
  }


  

  return (
    <>
      <div>
        
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>SEBZOR</h1>
      <div className="card">
        <button onClick={increaseCounter}>
          count is {count}
        </button>
        <SectionPlanesCreator api={tcApi as WorkspaceAPI.WorkspaceAPI}></SectionPlanesCreator>
        <MarkupAnnotations api={tcApi as WorkspaceAPI.WorkspaceAPI}></MarkupAnnotations>
        <ElementSearch api={tcApi as WorkspaceAPI.WorkspaceAPI}></ElementSearch>
        
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR is working
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
