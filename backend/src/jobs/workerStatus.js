let workerRunning = false;

exports.setWorkerRunning = (state) => {
  workerRunning = state;
};

exports.isWorkerRunning = () => workerRunning;
