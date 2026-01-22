interface ODataResponse<T> {
  d: {
    __count: string;
    results: T[];
  };
}

interface ShopFloor {
  __metadata: {
    id: string;
    uri: string;
    type: string;
  };
  created: string; // Date in string format (e.g., "/Date(1741621750926)/")
  createdBy: string;
  description: string;
  id: string;
  modified: string; // Date in string format (e.g., "/Date(1742990662349)/")
  modifiedBy: string;
  name: string;
  shortText: string;
  status: string;
  version: string;
  RuntimeErrorCode: Deferred;
  Label: {
    results: Label[];
  };
  ProcessFlow: Deferred;
  UaaUser: Deferred;
  WorkGroup: Deferred;
}

interface Deferred {
  __deferred: {
    uri: string;
  };
}

interface Label {
  __metadata: {
    id: string;
    uri: string;
    type: string;
  };
  Id: string;
  Name: string;
  ShopFloorId: string;
}

// Example usage for the full response
export type ODataShopFloorResponse = ODataResponse<ShopFloor>;
