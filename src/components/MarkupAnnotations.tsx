import { useRef, useState } from "react";
import type { Box3, MarkupPick, TextMarkup, Vector3, WorkspaceAPI, PropertySet, Property } from "trimble-connect-workspace-api";

export default function MarkupAnnotations({api}: {api: WorkspaceAPI}) {
    const previousIds = useRef<number[]>([])
    const [propertyName, setPropertyName] =  useState<string>("");

    function getMidPoint(bBox: Box3): Vector3 {
        const x = (bBox.min.x + bBox.max.x) / 2.0;
        const y = (bBox.min.y + bBox.max.y) / 2.0;
        const z = (bBox.min.z + bBox.max.z) / 2.0;
        
        return { x: x, y: y, z: z };
    }  

    async function getPropertyValues(modelId: string, objectId: number, propertyName: string): Promise<string> {
            const splitted = propertyName.split(".");    
            const set = splitted[0];
            const propertyType = splitted[1];
            
        

            const properties = await api.viewer.getObjectProperties(modelId, [objectId]);
            
            const prop = properties[0].properties;
            if (prop === undefined) return "";

            const propertySet = prop.find((p: PropertySet) => (p as any).name === set);
            if (propertySet ===  undefined || propertySet.properties === undefined) return "";


            const property = propertySet.properties.find((p: Property) => p.name === propertyType);
            if (property === undefined ) return "";

            console.log(propertySet);
                
        return property.value.toString();
    }


    async function triggerTextAnnotation() {

        await api.markup.removeMarkups(previousIds.current);

        const selection = await api.viewer.getSelection();
        if(selection.length == 0) return;
        
        var firstSelection = selection[0];
        if ((firstSelection as any).objectRuntimeIds === undefined) return;

        const objectRuntimeIds = (firstSelection as any).objectRuntimeIds as number[];

        const markups: TextMarkup[] = [];

        const bBoxes = await api.viewer.getObjectBoundingBoxes(firstSelection.modelId, objectRuntimeIds);
        for (let i = 0; i < bBoxes.length; i++) {
            const bBox = bBoxes[i];
            const midPoint = getMidPoint(bBox.boundingBox);
            

            const point: MarkupPick ={
                positionX: midPoint.x *1000,
                positionY: midPoint.y *1000,
                positionZ: midPoint.z *1000,
            };

            const value = await getPropertyValues(firstSelection.modelId, bBox.id, propertyName);

            const markup: TextMarkup = {
                text: value,
                start: point,
                end: point,
            };

            
                
            markups.push(markup);
            
            
        }

        const markupIds = (await api.markup.addTextMarkup(markups)).map(t=>t.id as number);
        previousIds.current = markupIds;

        //const markups = await api.markup.getTextMarkups();
        
    }

    return(
        <>
            <input type="text" value= {propertyName} onChange={e => setPropertyName(e.target.value)} />
            <button onClick={triggerTextAnnotation}>
                Text Anno
            </button>
        </>
    )

}