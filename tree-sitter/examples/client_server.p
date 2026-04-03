// Events
event eRequest: (source: machine, id: int);
event eResponse: (id: int, success: bool);
event eStart;

// Types
type tRequest = (source: machine, id: int);

// Client machine
machine Client
  sends eRequest;
  receives eResponse;
{
  var server: machine;
  var nextId: int;

  start state Init {
    entry (s: machine) {
      server = s;
      nextId = 0;
      goto Sending;
    }
  }

  state Sending {
    entry {
      send server, eRequest, (source = this, id = nextId);
      nextId = nextId + 1;
    }

    on eResponse do (resp: tRequest) {
      if (resp.success) {
        goto Done;
      } else {
        goto Sending;
      }
    }
  }

  state Done {
    ignore eResponse;
  }
}

// Server machine
machine Server
  receives eRequest;
  sends eResponse;
{
  start state Listening {
    on eRequest do (req: tRequest) {
      var success: bool;
      success = $;
      send req.source, eResponse, (id = req.id, success = success);
    }
  }
}

// Spec machine
spec RequestResponseMonitor observes eRequest, eResponse {
  var pending: map[int, machine];

  start state WaitForRequest {
    on eRequest do (req: tRequest) {
      pending[req.id] = req.source;
    }

    on eResponse do (resp: tRequest) {
      assert resp.id in pending, "Response without request";
      pending -= resp.id;
    }
  }
}

// Test
test tcClientServer [main = TestDriver] :
  assert RequestResponseMonitor in
    compose { TestDriver }, { Client }, { Server -> IServer };

// Implementation
implementation DefaultImpl : { Client, Server };

// Module
module ServerModule = { Server -> IServer };
