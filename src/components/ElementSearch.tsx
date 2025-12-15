import { useEffect, useRef, useState } from "react";
import type { WorkspaceAPI, ObjectSelector, ObjectProperties, PropertySet, Property } from "trimble-connect-workspace-api";

export default function ElementSearch({api}: {api: WorkspaceAPI}) {
    const [searchValue, setSearchValue] =  useState<string>('');
    const modelId = useRef<string>('');
    const modelObjects = useRef<ObjectProperties[]>([]);   
    
    useEffect(() => {
        async function getObjectProperties() {
            const objectSelector : ObjectSelector ={
                output: {loadProperties: true}
            };
            
            const response = await api.viewer.getObjects(objectSelector);
            if (response.length == 0) return;
            
            modelId.current = response[0].modelId;
            modelObjects.current = response[0].objects;

    
        }

        getObjectProperties();
            
    },[]);

    useEffect(() => {
        if(modelObjects.current.length == 0) return;
        if(searchValue.length == 0) return;

        const lowerSearch = searchValue.toLowerCase();

        const result: ObjectProperties[] = [];
        for (const modelObject of modelObjects.current) {
            if(modelObject.properties === undefined) continue;

            const anyMeets = modelObject.properties.some((pSet: PropertySet) => {
                if (pSet.properties === undefined) {
                    
                }else {
                    return pSet.properties.some((p: Property) =>
                        p.value.toLocaleString().toLowerCase().includes(lowerSearch))
                }
            }
            );
            if(anyMeets) result.push(modelObject);
        }


        const objectSelector : ObjectSelector={
            modelObjectIds: [{modelId: modelId.current, objectRuntimeIds: result.map(r=>r.id)}]
        };
        
        
        api.viewer.setSelection(objectSelector, "set");
        
    }, [searchValue]);

    return(
        <>
            <p>Search Input</p>
            <input type="text" 
                value= {searchValue} 
                onChange={e => {setSearchValue(e.target.value)}} />

        </>
    )
}