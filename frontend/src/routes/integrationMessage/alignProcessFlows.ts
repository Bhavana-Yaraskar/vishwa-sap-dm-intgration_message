// This is a helper function to be imported in the main Svelte component
// It matches and aligns process flows between two PPDs

/**
 * Represents a process flow in the PPD
 */
export interface ProcessFlow {
  id: string;
  name: string;
  shortText: string | null;
  components: ComponentFlowRow[];
}

/**
 * Represents a pair of aligned process flows
 */
export interface ProcessFlowPair {
  leftFlow: ProcessFlow | null;
  rightFlow: ProcessFlow | null;
  exists: { left: boolean; right: boolean };
  componentCountDiffers: boolean; // true if component counts are different
  hasComponentDifferences: boolean; // true if any components are different or missing
}

/**
 * Represents a pair of aligned Component flows
 */
export interface ComponentFlowRow {
	id: string;
	name: string;
	type: string ;
	content: string | null;
	pfid: string 
}

/**
 * Represents a pair of aligned components with comparison info
 */
export interface ComponentPair {
  leftComponent: ComponentFlowRow | null;
  rightComponent: ComponentFlowRow | null;
  exists: { left: boolean; right: boolean };
  isDifferent: boolean; // true if components exist on both sides but have different content/type
}

/**
 * Compares two components to check if they are identical
 */
function areComponentsIdentical(left: ComponentFlowRow, right: ComponentFlowRow): boolean {
  return left.type === right.type && 
         left.content === right.content;
}

/**
 * Checks if two process flows have component differences
 * @returns Object with componentCountDiffers and hasComponentDifferences flags
 */
function checkComponentDifferences(leftFlow: ProcessFlow | null, rightFlow: ProcessFlow | null): {
  componentCountDiffers: boolean;
  hasComponentDifferences: boolean;
} {
  if (!leftFlow || !rightFlow) {
    return { componentCountDiffers: false, hasComponentDifferences: false };
  }

  const countDiffers = leftFlow.components.length !== rightFlow.components.length;
  
  // Create a map of right components for comparison
  const rightComponentMap = new Map<string, ComponentFlowRow>();
  rightFlow.components.forEach(comp => {
    rightComponentMap.set(comp.name.toLowerCase(), comp);
  });

  let hasDifferences = false;

  // Check if any left components are missing or different in right
  for (const leftComp of leftFlow.components) {
    const rightComp = rightComponentMap.get(leftComp.name.toLowerCase());
    if (!rightComp || !areComponentsIdentical(leftComp, rightComp)) {
      hasDifferences = true;
      break;
    }
  }

  // Check if any right components are missing in left
  if (!hasDifferences) {
    const leftComponentMap = new Map<string, ComponentFlowRow>();
    leftFlow.components.forEach(comp => {
      leftComponentMap.set(comp.name.toLowerCase(), comp);
    });

    for (const rightComp of rightFlow.components) {
      if (!leftComponentMap.has(rightComp.name.toLowerCase())) {
        hasDifferences = true;
        break;
      }
    }
  }

  return {
    componentCountDiffers: countDiffers,
    hasComponentDifferences: hasDifferences  // Only true for actual content/type differences, NOT count
  };
}

/**
 * Aligns components between two process flows
 * @param leftComponents Components from the left process flow (Quality)
 * @param rightComponents Components from the right process flow (Production)
 * @returns An array of aligned component pairs with difference indicators
 */
export function alignComponents(leftComponents: ComponentFlowRow[], rightComponents: ComponentFlowRow[]): ComponentPair[] {
  const rightComponentMap = new Map<string, ComponentFlowRow>();
  rightComponents.forEach(component => {
    rightComponentMap.set(component.name.toLowerCase(), component);
  });

  const alignedPairs: ComponentPair[] = [];
  const processedRightNames = new Set<string>();

  // First, match components by name
  leftComponents.forEach(leftComponent => {
    const leftKey = leftComponent.name.toLowerCase();
    const matchingRightComponent = rightComponentMap.get(leftKey);
    
    if (matchingRightComponent) {
      alignedPairs.push({
        leftComponent,
        rightComponent: matchingRightComponent,
        exists: { left: true, right: true },
        isDifferent: !areComponentsIdentical(leftComponent, matchingRightComponent)
      });
      processedRightNames.add(leftKey);
    } else {
      alignedPairs.push({
        leftComponent,
        rightComponent: null,
        exists: { left: true, right: false },
        isDifferent: false
      });
    }
  });

  // Add remaining right components that don't have matches
  rightComponents.forEach(rightComponent => {
    const rightKey = rightComponent.name.toLowerCase();
    if (!processedRightNames.has(rightKey)) {
      alignedPairs.push({
        leftComponent: null,
        rightComponent,
        exists: { left: false, right: true },
        isDifferent: false
      });
    }
  });

  return alignedPairs;
}

/**
 * Aligns process flows between two PPDs
 * @param leftFlows Process flows from the left PPD (Quality)
 * @param rightFlows Process flows from the right PPD (Production)
 * @returns An array of aligned process flow pairs
 */
export function alignProcessFlows(leftFlows: ProcessFlow[], rightFlows: ProcessFlow[]): ProcessFlowPair[] {
  // Create a map for faster lookup of right flows
  const rightFlowMap = new Map<string, ProcessFlow>();
  rightFlows.forEach(flow => {
    // Use lowercase for case-insensitive comparison
    rightFlowMap.set(flow.name.toLowerCase(), flow);
  });

  // Keep track of used right flows
  const usedRightFlows = new Set<string>();

  // Create aligned pairs (matching left flows with right flows)
  const alignedPairs: ProcessFlowPair[] = [];
  const processedLeftIds = new Set<string>();
  const processedRightIds = new Set<string>();

  // First, match by name (case insensitive)
  leftFlows.forEach(leftFlow => {
    const leftFlowKey = leftFlow.name.toLowerCase();
    const matchingRightFlow = rightFlowMap.get(leftFlowKey);
    
    if (matchingRightFlow) {
      const componentDiffs = checkComponentDifferences(leftFlow, matchingRightFlow);
      alignedPairs.push({
        leftFlow,
        rightFlow: matchingRightFlow,
        exists: { left: true, right: true },
        componentCountDiffers: componentDiffs.componentCountDiffers,
        hasComponentDifferences: componentDiffs.hasComponentDifferences
      });
      usedRightFlows.add(leftFlowKey);
      processedLeftIds.add(leftFlow.id);
      processedRightIds.add(matchingRightFlow.id);
    }
  });

  // Then add left flows that don't have matches
  leftFlows.forEach(leftFlow => {
    if (!processedLeftIds.has(leftFlow.id)) {
      alignedPairs.push({
        leftFlow,
        rightFlow: null,
        exists: { left: true, right: false },
        componentCountDiffers: false,
        hasComponentDifferences: false
      });
    }
  });

  // Then add right flows that don't have matches
  rightFlows.forEach(rightFlow => {
    if (!processedRightIds.has(rightFlow.id)) {
      alignedPairs.push({
        leftFlow: null,
        rightFlow,
        exists: { left: false, right: true },
        componentCountDiffers: false,
        hasComponentDifferences: false
      });
    }
  });

  // Sort the alignedPairs to group matched flows first, then show the ones that exist only in one side
  alignedPairs.sort((a, b) => {
    // Sort by whether they are matched pairs (both left and right exist)
    const aMatched = a.exists.left && a.exists.right;
    const bMatched = b.exists.left && b.exists.right;
    
    if (aMatched && !bMatched) return -1;
    if (!aMatched && bMatched) return 1;
    
    // Then sort by name if both exist in left or right
    if (a.leftFlow && b.leftFlow) {
      return a.leftFlow.name.localeCompare(b.leftFlow.name);
    } else if (a.rightFlow && b.rightFlow) {
      return a.rightFlow.name.localeCompare(b.rightFlow.name);
    }
    
    // Default case
    return 0;
  });

  return alignedPairs;
}
